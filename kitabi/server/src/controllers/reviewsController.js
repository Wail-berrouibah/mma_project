import { pool } from '../config/db.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import { toPublicReview } from '../utils/serializers.js'

const REVIEW_SELECT = `
  SELECT r.id, r.user_id, r.book_id, r.rating, r.comment, r.created_at, r.updated_at,
         u.name AS user_name
    FROM reviews r
    JOIN users u ON u.id = r.user_id
`

function parseRating(value) {
  const rating = Number(value)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new HttpError(400, 'Rating must be an integer between 1 and 5.')
  }
  return rating
}

function cleanComment(value) {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Comment must be a string.')
  }
  const trimmed = value.trim()
  if (trimmed.length > 2000) {
    throw new HttpError(400, 'Comment must be 2000 characters or fewer.')
  }
  return trimmed || null
}

async function ensureBook(bookId) {
  const [rows] = await pool.execute('SELECT id FROM books WHERE id = ? LIMIT 1', [bookId])
  if (rows.length === 0) {
    throw new HttpError(404, 'Book not found.')
  }
}

async function findReview(id) {
  const [rows] = await pool.execute(`${REVIEW_SELECT} WHERE r.id = ? LIMIT 1`, [id])
  if (rows.length === 0) {
    throw new HttpError(404, 'Review not found.')
  }
  return rows[0]
}

export const listBookReviews = asyncHandler(async (req, res) => {
  const { bookId } = req.params
  await ensureBook(bookId)

  const [rows] = await pool.execute(
    `${REVIEW_SELECT} WHERE r.book_id = ? ORDER BY r.created_at DESC, r.id DESC`,
    [bookId],
  )

  res.json({ reviews: rows.map(toPublicReview) })
})

export const createReview = asyncHandler(async (req, res) => {
  const { bookId } = req.params
  await ensureBook(bookId)

  const body = req.body ?? {}
  const rating = parseRating(body.rating)
  const comment = cleanComment(body.comment) ?? null

  const [existing] = await pool.execute(
    'SELECT id FROM reviews WHERE user_id = ? AND book_id = ? LIMIT 1',
    [req.user.id, bookId],
  )

  if (existing.length > 0) {
    throw new HttpError(409, 'You have already reviewed this book.')
  }

  const [result] = await pool.execute(
    'INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?, ?, ?, ?)',
    [req.user.id, bookId, rating, comment],
  )

  const review = await findReview(result.insertId)
  res.status(201).json({ review: toPublicReview(review) })
})

export const updateReview = asyncHandler(async (req, res) => {
  const existing = await findReview(req.params.id)

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    throw new HttpError(403, 'You can only edit your own reviews.')
  }

  const body = req.body ?? {}
  const rating = body.rating === undefined ? existing.rating : parseRating(body.rating)
  const comment = body.comment === undefined ? existing.comment : cleanComment(body.comment)

  await pool.execute('UPDATE reviews SET rating = ?, comment = ? WHERE id = ?', [
    rating,
    comment,
    existing.id,
  ])

  const review = await findReview(existing.id)
  res.json({ review: toPublicReview(review) })
})

export const deleteReview = asyncHandler(async (req, res) => {
  const existing = await findReview(req.params.id)

  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    throw new HttpError(403, 'You can only delete your own reviews.')
  }

  await pool.execute('DELETE FROM reviews WHERE id = ?', [existing.id])
  res.status(204).send()
})
