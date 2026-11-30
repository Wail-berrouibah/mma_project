import { pool } from '../config/db.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import { toPublicListing } from '../utils/serializers.js'

const CONDITIONS = new Set(['new', 'used', 'like_new', 'good', 'fair', 'poor'])
const FORMATS = new Set(['physical', 'digital'])
const STATUSES = new Set(['active', 'sold', 'inactive', 'draft'])

const LISTING_SELECT = `
  SELECT l.id, l.user_id, l.book_id, l.price, l.\`condition\`, l.format, l.stock,
         l.status, l.exchangeable, l.views, l.created_at, l.updated_at,
         b.title, b.author, b.isbn, b.description, b.cover_url,
         c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
         u.name AS seller_name
    FROM listings l
    JOIN books b ON b.id = l.book_id
    JOIN categories c ON c.id = b.category_id
    JOIN users u ON u.id = l.user_id
`

const SORTS = {
  newest: 'l.created_at DESC, l.id DESC',
  oldest: 'l.created_at ASC, l.id ASC',
  'price-asc': 'l.price ASC, l.id ASC',
  'price-desc': 'l.price DESC, l.id DESC',
  title: 'b.title ASC',
}

function cleanRequiredString(value, maxLength, label) {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) throw new HttpError(400, `${label} is required.`)
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`)
  }
  return trimmed
}

function cleanOptionalString(value, maxLength, label) {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string') throw new HttpError(400, `${label} must be a string.`)
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`)
  }
  return trimmed || null
}

function cleanPrice(value) {
  const price = Number(value)
  if (!Number.isFinite(price) || price <= 0) {
    throw new HttpError(400, 'Enter a price greater than zero.')
  }
  if (price > 100000) {
    throw new HttpError(400, 'Price is too high.')
  }
  return Number(price.toFixed(2))
}

function cleanStock(value, fallback = 1) {
  if (value === undefined || value === null || value === '') return fallback
  const stock = Number.parseInt(value, 10)
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) {
    throw new HttpError(400, 'Stock must be a whole number between 0 and 9999.')
  }
  return stock
}

function cleanEnum(value, allowed, label, fallback) {
  const clean = typeof value === 'string' ? value.trim() : fallback
  if (!allowed.has(clean)) {
    throw new HttpError(400, `${label} is not valid.`)
  }
  return clean
}

function booleanValue(value, fallback) {
  if (value === undefined || value === null) return fallback
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value !== 0
  if (typeof value === 'string') return value === 'true' || value === '1'
  return fallback
}

async function resolveCategoryId(raw) {
  if (raw === undefined || raw === null || raw === '') {
    throw new HttpError(400, 'Category is required.')
  }

  const text = String(raw).trim()
  const [rows] = /^\d+$/.test(text)
    ? await pool.execute('SELECT id FROM categories WHERE id = ? LIMIT 1', [Number(text)])
    : await pool.execute('SELECT id FROM categories WHERE slug = ? LIMIT 1', [text])

  if (rows.length === 0) throw new HttpError(400, 'Category not found.')
  return rows[0].id
}

async function findListingRow(id) {
  const [rows] = await pool.execute(`${LISTING_SELECT} WHERE l.id = ? LIMIT 1`, [id])
  if (rows.length === 0) throw new HttpError(404, 'Listing not found.')
  return rows[0]
}

async function findListingPlain(id) {
  const [rows] = await pool.execute(
    'SELECT id, user_id, book_id, price, `condition`, format, stock, status, exchangeable FROM listings WHERE id = ? LIMIT 1',
    [id],
  )
  if (rows.length === 0) throw new HttpError(404, 'Listing not found.')
  return rows[0]
}

function assertOwner(listing, user) {
  if (user.role !== 'admin' && Number(listing.user_id) !== Number(user.id)) {
    throw new HttpError(403, 'You can only manage your own listings.')
  }
}

function buildFilters(query) {
  const conditions = []
  const params = []

  if (typeof query.q === 'string' && query.q.trim()) {
    const like = `%${query.q.trim()}%`
    conditions.push('(b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)')
    params.push(like, like, like)
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    const value = query.category.trim()
    if (/^\d+$/.test(value)) {
      conditions.push('b.category_id = ?')
      params.push(Number(value))
    } else {
      conditions.push('c.slug = ?')
      params.push(value)
    }
  }

  if (typeof query.condition === 'string' && query.condition.trim()) {
    conditions.push('l.`condition` = ?')
    params.push(query.condition.trim())
  }

  if (typeof query.format === 'string' && query.format.trim()) {
    conditions.push('l.format = ?')
    params.push(query.format.trim())
  }

  return { conditions, params }
}

function paginate(query, fallbackLimit = 24, maxLimit = 100) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1)
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || fallbackLimit))
  return { page, limit, offset: (page - 1) * limit }
}

async function respondWithListings(res, baseConditions, baseParams, query, options = {}) {
  const { conditions, params } = buildFilters(query)
  const allConditions = [...baseConditions, ...conditions]
  const where = allConditions.length ? `WHERE ${allConditions.join(' AND ')}` : ''
  const order = SORTS[query.sort] || SORTS.newest
  const { page, limit, offset } = paginate(query, options.fallbackLimit, options.maxLimit)
  const allParams = [...baseParams, ...params]

  const [rows] = await pool.execute(
    `${LISTING_SELECT} ${where} ORDER BY ${order} LIMIT ${limit} OFFSET ${offset}`,
    allParams,
  )

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM listings l
       JOIN books b ON b.id = l.book_id
       JOIN categories c ON c.id = b.category_id
       ${where}`,
    allParams,
  )

  const total = Number(countRows[0].total)

  res.json({
    listings: rows.map(toPublicListing),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
    },
  })
}

export const listListings = asyncHandler(async (req, res) => {
  await respondWithListings(res, ["l.status = 'active'", 'l.stock > 0'], [], req.query)
})

export const listMyListings = asyncHandler(async (req, res) => {
  const conditions = ['l.user_id = ?']
  const params = [req.user.id]

  if (typeof req.query.status === 'string' && req.query.status.trim()) {
    conditions.push('l.status = ?')
    params.push(req.query.status.trim())
  }

  await respondWithListings(res, conditions, params, req.query, {
    fallbackLimit: 100,
    maxLimit: 200,
  })
})

export const getListing = asyncHandler(async (req, res) => {
  const row = await findListingRow(req.params.id)
  res.json({ listing: toPublicListing(row) })
})

export const createListing = asyncHandler(async (req, res) => {
  const body = req.body ?? {}
  const title = cleanRequiredString(body.title, 255, 'Title')
  const author = cleanRequiredString(body.author, 255, 'Author')
  const description = cleanOptionalString(body.description, 65535, 'Description')
  const isbn = cleanOptionalString(body.isbn, 32, 'ISBN')
  const coverUrl =
    cleanOptionalString(body.coverUrl ?? body.cover_url, 500, 'Cover URL') ?? null
  const categoryId = await resolveCategoryId(
    body.categoryId ?? body.category_id ?? body.category,
  )
  const price = cleanPrice(body.price)
  const stock = cleanStock(body.stock, 1)
  const condition = cleanEnum(body.condition, CONDITIONS, 'Condition', 'used')
  const format = cleanEnum(body.format, FORMATS, 'Format', 'physical')
  const status = cleanEnum(body.status, STATUSES, 'Status', 'active')
  const exchangeable =
    format === 'digital' ? false : booleanValue(body.exchangeable, true)

  const [books] = await pool.execute(
    `SELECT id FROM books
      WHERE category_id = ?
        AND LOWER(title) = LOWER(?)
        AND LOWER(COALESCE(author, '')) = LOWER(?)
      LIMIT 1`,
    [categoryId, title, author],
  )

  let bookId

  if (books.length > 0) {
    bookId = books[0].id
    await pool.execute(
      `UPDATE books
          SET description = COALESCE(description, ?),
              cover_url = COALESCE(cover_url, ?),
              isbn = COALESCE(isbn, ?)
        WHERE id = ?`,
      [description, coverUrl, isbn, bookId],
    )
  } else {
    const [result] = await pool.execute(
      `INSERT INTO books (category_id, title, author, isbn, description, cover_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [categoryId, title, author, isbn, description, coverUrl],
    )
    bookId = result.insertId
  }

  const [result] = await pool.execute(
    `INSERT INTO listings
       (user_id, book_id, price, \`condition\`, format, stock, status, exchangeable)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, bookId, price, condition, format, stock, status, exchangeable ? 1 : 0],
  )

  const row = await findListingRow(result.insertId)
  res.status(201).json({ listing: toPublicListing(row) })
})

export const updateListing = asyncHandler(async (req, res) => {
  const existing = await findListingPlain(req.params.id)
  assertOwner(existing, req.user)

  const body = req.body ?? {}

  const price =
    body.price === undefined ? Number(existing.price) : cleanPrice(body.price)
  const stock = body.stock === undefined ? Number(existing.stock) : cleanStock(body.stock)
  const condition =
    body.condition === undefined
      ? existing.condition
      : cleanEnum(body.condition, CONDITIONS, 'Condition')
  const format =
    body.format === undefined
      ? existing.format || 'physical'
      : cleanEnum(body.format, FORMATS, 'Format')
  const status =
    body.status === undefined
      ? existing.status
      : cleanEnum(body.status, STATUSES, 'Status')
  const exchangeable =
    format === 'digital'
      ? false
      : booleanValue(body.exchangeable, Boolean(existing.exchangeable))

  await pool.execute(
    `UPDATE listings
        SET price = ?, \`condition\` = ?, format = ?, stock = ?, status = ?, exchangeable = ?
      WHERE id = ?`,
    [price, condition, format, stock, status, exchangeable ? 1 : 0, existing.id],
  )

  const bookId = body.bookId ?? body.book_id
  if (
    body.title !== undefined ||
    body.author !== undefined ||
    body.description !== undefined ||
    body.isbn !== undefined ||
    body.coverUrl !== undefined ||
    body.cover_url !== undefined ||
    body.categoryId !== undefined ||
    body.category_id !== undefined ||
    body.category !== undefined ||
    bookId !== undefined
  ) {
    const [bookRows] = await pool.execute(
      'SELECT id, title, author, isbn, description, cover_url, category_id FROM books WHERE id = ? LIMIT 1',
      [existing.book_id],
    )

    if (bookRows.length > 0) {
      const book = bookRows[0]
      const title =
        body.title === undefined
          ? book.title
          : cleanRequiredString(body.title, 255, 'Title')
      const author =
        body.author === undefined
          ? book.author
          : cleanRequiredString(body.author, 255, 'Author')
      const description =
        body.description === undefined
          ? book.description
          : cleanOptionalString(body.description, 65535, 'Description')
      const isbn =
        body.isbn === undefined ? book.isbn : cleanOptionalString(body.isbn, 32, 'ISBN')
      const coverUrl =
        body.coverUrl === undefined && body.cover_url === undefined
          ? book.cover_url
          : cleanOptionalString(body.coverUrl ?? body.cover_url, 500, 'Cover URL')
      const categoryId =
        body.categoryId === undefined &&
        body.category_id === undefined &&
        body.category === undefined
          ? book.category_id
          : await resolveCategoryId(body.categoryId ?? body.category_id ?? body.category)

      await pool.execute(
        `UPDATE books
            SET title = ?, author = ?, isbn = ?, description = ?, cover_url = ?, category_id = ?
          WHERE id = ?`,
        [title, author, isbn, description, coverUrl, categoryId, book.id],
      )
    }
  }

  const row = await findListingRow(existing.id)
  res.json({ listing: toPublicListing(row) })
})

export const deleteListing = asyncHandler(async (req, res) => {
  const existing = await findListingPlain(req.params.id)
  assertOwner(existing, req.user)

  const [orderRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM order_items WHERE listing_id = ?',
    [existing.id],
  )

  if (Number(orderRows[0].total) > 0) {
    throw new HttpError(
      409,
      'This listing has orders and cannot be deleted. Mark it as sold or inactive instead.',
    )
  }

  await pool.execute('DELETE FROM listings WHERE id = ?', [existing.id])

  const [listingRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM listings WHERE book_id = ?',
    [existing.book_id],
  )
  const [reviewRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM reviews WHERE book_id = ?',
    [existing.book_id],
  )

  if (Number(listingRows[0].total) === 0 && Number(reviewRows[0].total) === 0) {
    await pool.execute('DELETE FROM books WHERE id = ?', [existing.book_id])
  }

  res.status(204).send()
})
