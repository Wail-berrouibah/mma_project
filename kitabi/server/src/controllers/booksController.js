import { pool } from '../config/db.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import { toPublicBook } from '../utils/serializers.js'

const BOOK_SELECT = `
  SELECT b.id, b.category_id, b.title, b.author, b.isbn, b.description, b.cover_url,
         b.created_at, b.updated_at,
         c.name AS category_name, c.slug AS category_slug,
         ROUND(AVG(r.rating), 2) AS rating_average,
         COUNT(r.id) AS review_count
    FROM books b
    JOIN categories c ON c.id = b.category_id
    LEFT JOIN reviews r ON r.book_id = b.id
`

function parseId(value, label) {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `${label} is required.`)
  }
  return id
}

function cleanRequiredString(value, maxLength, label) {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) {
    throw new HttpError(400, `${label} is required.`)
  }
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`)
  }
  return trimmed
}

function cleanOptionalString(value, maxLength, label) {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') {
    throw new HttpError(400, `${label} must be a string.`)
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    throw new HttpError(400, `${label} must be ${maxLength} characters or fewer.`)
  }
  return trimmed || null
}

async function ensureCategory(categoryId) {
  const [rows] = await pool.execute('SELECT id FROM categories WHERE id = ? LIMIT 1', [
    categoryId,
  ])
  if (rows.length === 0) {
    throw new HttpError(400, 'Category not found.')
  }
}

async function findBook(id) {
  const [rows] = await pool.execute(
    `${BOOK_SELECT} WHERE b.id = ? GROUP BY b.id, c.id LIMIT 1`,
    [id],
  )
  if (rows.length === 0) {
    throw new HttpError(404, 'Book not found.')
  }
  return rows[0]
}

async function findBookPlain(id) {
  const [rows] = await pool.execute(
    'SELECT id, category_id, title, author, isbn, description, cover_url FROM books WHERE id = ? LIMIT 1',
    [id],
  )
  if (rows.length === 0) {
    throw new HttpError(404, 'Book not found.')
  }
  return rows[0]
}

export const listBooks = asyncHandler(async (req, res) => {
  const { q, category } = req.query
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 12))
  const offset = (page - 1) * limit

  const conditions = []
  const params = []

  if (typeof category === 'string' && category.trim()) {
    const value = category.trim()
    if (/^\d+$/.test(value)) {
      conditions.push('b.category_id = ?')
      params.push(Number(value))
    } else {
      conditions.push('c.slug = ?')
      params.push(value)
    }
  }

  if (typeof q === 'string' && q.trim()) {
    const like = `%${q.trim()}%`
    conditions.push('(b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)')
    params.push(like, like, like)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const [rows] = await pool.execute(
    `${BOOK_SELECT} ${where} GROUP BY b.id, c.id
     ORDER BY b.created_at DESC, b.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params,
  )

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
       FROM books b
       JOIN categories c ON c.id = b.category_id
       ${where}`,
    params,
  )

  const total = Number(countRows[0].total)

  res.json({
    books: rows.map(toPublicBook),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 0,
    },
  })
})

export const getBook = asyncHandler(async (req, res) => {
  const row = await findBook(req.params.id)
  res.json({ book: toPublicBook(row) })
})

export const createBook = asyncHandler(async (req, res) => {
  const body = req.body ?? {}
  const categoryId = parseId(body.categoryId ?? body.category_id, 'Category')
  await ensureCategory(categoryId)

  const title = cleanRequiredString(body.title, 255, 'Title')
  const author = cleanOptionalString(body.author, 255, 'Author') ?? null
  const isbn = cleanOptionalString(body.isbn, 32, 'ISBN') ?? null
  const description = cleanOptionalString(body.description, 65535, 'Description') ?? null
  const coverUrl = cleanOptionalString(body.coverUrl ?? body.cover_url, 500, 'Cover URL') ?? null

  const [result] = await pool.execute(
    `INSERT INTO books (category_id, title, author, isbn, description, cover_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [categoryId, title, author, isbn, description, coverUrl],
  )

  const row = await findBook(result.insertId)
  res.status(201).json({ book: toPublicBook(row) })
})

export const updateBook = asyncHandler(async (req, res) => {
  const existing = await findBookPlain(req.params.id)
  const body = req.body ?? {}

  let categoryId = existing.category_id
  if (body.categoryId !== undefined || body.category_id !== undefined) {
    categoryId = parseId(body.categoryId ?? body.category_id, 'Category')
    await ensureCategory(categoryId)
  }

  const title =
    body.title === undefined ? existing.title : cleanRequiredString(body.title, 255, 'Title')
  const author =
    body.author === undefined ? existing.author : cleanOptionalString(body.author, 255, 'Author')
  const isbn =
    body.isbn === undefined ? existing.isbn : cleanOptionalString(body.isbn, 32, 'ISBN')
  const description =
    body.description === undefined
      ? existing.description
      : cleanOptionalString(body.description, 65535, 'Description')
  const coverUrl =
    body.coverUrl === undefined && body.cover_url === undefined
      ? existing.cover_url
      : cleanOptionalString(body.coverUrl ?? body.cover_url, 500, 'Cover URL')

  await pool.execute(
    `UPDATE books
        SET category_id = ?, title = ?, author = ?, isbn = ?, description = ?, cover_url = ?
      WHERE id = ?`,
    [categoryId, title, author, isbn, description, coverUrl, existing.id],
  )

  const row = await findBook(existing.id)
  res.json({ book: toPublicBook(row) })
})

export const deleteBook = asyncHandler(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM books WHERE id = ?', [req.params.id])

  if (result.affectedRows === 0) {
    throw new HttpError(404, 'Book not found.')
  }

  res.status(204).send()
})
