import { randomBytes } from 'node:crypto'
import { pool } from '../config/db.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import { toPublicOrder, toPublicOrderItem } from '../utils/serializers.js'
import { requireEmail } from '../utils/validators.js'

const FREE_SHIPPING = 35
const SHIPPING_FEE = 4.95
const MAX_QUANTITY = 99

const ORDER_SELECT = `
  SELECT o.id, o.user_id, o.reference, o.status, o.subtotal, o.shipping_fee, o.total,
         o.shipping_name, o.shipping_email, o.shipping_phone, o.shipping_address,
         o.shipping_city, o.shipping_postal, o.shipping_country,
         o.created_at, o.updated_at
    FROM orders o
`

const ORDER_ITEMS_SELECT = `
  SELECT oi.id, oi.order_id, oi.listing_id, oi.quantity, oi.unit_price,
         b.id AS book_id, b.title, b.author, b.cover_url,
         l.user_id AS seller_id, u.name AS seller_name
    FROM order_items oi
    JOIN listings l ON l.id = oi.listing_id
    JOIN books b ON b.id = l.book_id
    JOIN users u ON u.id = l.user_id
`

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

function cleanShipping(body) {
  const source = body ?? {}
  return {
    name: cleanRequiredString(source.name, 160, 'Full name'),
    email: requireEmail(source.email),
    phone: cleanOptionalString(source.phone, 40, 'Phone'),
    address: cleanRequiredString(source.address, 255, 'Street address'),
    city: cleanRequiredString(source.city, 120, 'City'),
    postal: cleanRequiredString(source.postal, 40, 'Postal code'),
    country: cleanRequiredString(source.country, 120, 'Country'),
  }
}

function cleanItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'Your bag is empty.')
  }
  if (items.length > 50) {
    throw new HttpError(400, 'You can order at most 50 different titles at once.')
  }

  return items.map((item) => {
    const quantity = Number.parseInt(item?.quantity, 10)
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new HttpError(400, `Quantities must be between 1 and ${MAX_QUANTITY}.`)
    }

    const listingId = Number.parseInt(item?.listingId, 10)
    const bookId = Number.parseInt(item?.bookId, 10)
    const hasListing = Number.isInteger(listingId) && listingId > 0
    const hasBook = Number.isInteger(bookId) && bookId > 0

    if (!hasListing && !hasBook) {
      throw new HttpError(400, 'Each item needs a valid book or listing.')
    }

    return {
      listingId: hasListing ? listingId : null,
      bookId: hasBook ? bookId : null,
      quantity,
    }
  })
}

function makeReference() {
  return `KB-${randomBytes(4).toString('hex').toUpperCase()}`
}

function describeStock(stock, title) {
  return `Only ${stock} cop${stock === 1 ? 'y' : 'ies'} of "${title}" left in stock.`
}

async function loadOrderItems(orderIds, sellerId) {
  if (orderIds.length === 0) return new Map()

  const params = [orderIds]
  let sql = `${ORDER_ITEMS_SELECT} WHERE oi.order_id IN (?)`

  if (sellerId !== undefined) {
    sql += ' AND l.user_id = ?'
    params.push(sellerId)
  }

  sql += ' ORDER BY oi.id ASC'

  const [rows] = await pool.query(sql, params)
  const grouped = new Map()

  for (const row of rows) {
    if (!grouped.has(row.order_id)) grouped.set(row.order_id, [])
    grouped.get(row.order_id).push(toPublicOrderItem(row))
  }

  return grouped
}

async function loadOrder(orderId) {
  const [rows] = await pool.execute(`${ORDER_SELECT} WHERE o.id = ? LIMIT 1`, [orderId])
  if (rows.length === 0) return null
  const grouped = await loadOrderItems([orderId])
  return toPublicOrder(rows[0], grouped.get(orderId) || [])
}

export const createOrder = asyncHandler(async (req, res) => {
  const body = req.body ?? {}
  const shipping = cleanShipping(body.shipping ?? body.customer)
  const requested = cleanItems(body.items)

  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const resolved = new Map()

    for (const item of requested) {
      let listing

      if (item.listingId) {
        const [rows] = await connection.execute(
          `SELECT l.id, l.user_id, l.price, l.stock, l.status, l.book_id, b.title
             FROM listings l
             JOIN books b ON b.id = l.book_id
            WHERE l.id = ?
            FOR UPDATE`,
          [item.listingId],
        )
        listing = rows[0]
      } else {
        const [rows] = await connection.execute(
          `SELECT l.id, l.user_id, l.price, l.stock, l.status, l.book_id, b.title
             FROM listings l
             JOIN books b ON b.id = l.book_id
            WHERE l.book_id = ? AND l.status = 'active' AND l.stock > 0
              AND l.user_id <> ?
            ORDER BY l.price ASC, l.id ASC
            LIMIT 1
            FOR UPDATE`,
          [item.bookId, req.user.id],
        )
        listing = rows[0]
      }

      if (!listing) {
        throw new HttpError(404, 'One of the books is no longer available.')
      }

      if (Number(listing.user_id) === Number(req.user.id)) {
        throw new HttpError(400, `You cannot buy your own listing "${listing.title}".`)
      }

      if (listing.status !== 'active' || Number(listing.stock) <= 0) {
        throw new HttpError(409, `"${listing.title}" is no longer available.`)
      }

      const existing = resolved.get(listing.id)
      if (existing) {
        existing.quantity += item.quantity
      } else {
        resolved.set(listing.id, {
          id: listing.id,
          price: Number(listing.price),
          stock: Number(listing.stock),
          title: listing.title,
          quantity: item.quantity,
        })
      }
    }

    let subtotal = 0

    for (const item of resolved.values()) {
      if (item.quantity > item.stock) {
        throw new HttpError(409, describeStock(item.stock, item.title))
      }
      subtotal += item.price * item.quantity
    }

    const roundedSubtotal = Number(subtotal.toFixed(2))
    const shippingFee = roundedSubtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE
    const total = Number((roundedSubtotal + shippingFee).toFixed(2))

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
         (user_id, reference, status, subtotal, shipping_fee, total,
          shipping_name, shipping_email, shipping_phone, shipping_address,
          shipping_city, shipping_postal, shipping_country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        makeReference(),
        'paid',
        roundedSubtotal,
        shippingFee,
        total,
        shipping.name,
        shipping.email,
        shipping.phone,
        shipping.address,
        shipping.city,
        shipping.postal,
        shipping.country,
      ],
    )

    for (const item of resolved.values()) {
      await connection.execute(
        `INSERT INTO order_items (order_id, listing_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [orderResult.insertId, item.id, item.quantity, item.price],
      )

      const remaining = item.stock - item.quantity
      await connection.execute(
        'UPDATE listings SET stock = ?, status = ? WHERE id = ?',
        [remaining, remaining <= 0 ? 'sold' : 'active', item.id],
      )
    }

    await connection.commit()

    const order = await loadOrder(orderResult.insertId)
    res.status(201).json({ order })
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
})

export const listMyOrders = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `${ORDER_SELECT} WHERE o.user_id = ? ORDER BY o.created_at DESC, o.id DESC`,
    [req.user.id],
  )

  const grouped = await loadOrderItems(rows.map((row) => row.id))
  const orders = rows.map((row) => toPublicOrder(row, grouped.get(row.id) || []))

  res.json({ orders })
})

export const listSellerOrders = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT DISTINCT o.id, o.user_id, o.reference, o.status, o.subtotal, o.shipping_fee,
            o.total, o.shipping_name, o.shipping_email, o.shipping_phone,
            o.shipping_address, o.shipping_city, o.shipping_postal, o.shipping_country,
            o.created_at, o.updated_at
       FROM orders o
       JOIN order_items oi ON oi.order_id = o.id
       JOIN listings l ON l.id = oi.listing_id
      WHERE l.user_id = ?
      ORDER BY o.created_at DESC, o.id DESC`,
    [req.user.id],
  )

  const grouped = await loadOrderItems(
    rows.map((row) => row.id),
    req.user.id,
  )

  const orders = rows.map((row) => {
    const items = grouped.get(row.id) || []
    const order = toPublicOrder(row, items)
    order.sellerTotal = Number(
      items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2),
    )
    return order
  })

  res.json({ orders })
})

export const getOrder = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(`${ORDER_SELECT} WHERE o.id = ? LIMIT 1`, [
    req.params.id,
  ])

  if (rows.length === 0) {
    throw new HttpError(404, 'Order not found.')
  }

  const row = rows[0]

  if (req.user.role !== 'admin' && Number(row.user_id) !== Number(req.user.id)) {
    throw new HttpError(403, 'You cannot view this order.')
  }

  const grouped = await loadOrderItems([row.id])
  res.json({ order: toPublicOrder(row, grouped.get(row.id) || []) })
})
