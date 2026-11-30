import { pool } from '../config/db.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import { toPublicCategory } from '../utils/serializers.js'

const CATEGORY_COLUMNS = 'c.id, c.name, c.slug, c.created_at'

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function cleanName(value) {
  const name = typeof value === 'string' ? value.trim() : ''
  if (!name) {
    throw new HttpError(400, 'Name is required.')
  }
  if (name.length > 120) {
    throw new HttpError(400, 'Name must be 120 characters or fewer.')
  }
  return name
}

function cleanSlug(value, name) {
  const source = typeof value === 'string' && value.trim() ? value : name
  const slug = slugify(source)
  if (!slug) {
    throw new HttpError(400, 'Provide a valid slug (letters, numbers, hyphens).')
  }
  if (slug.length > 140) {
    throw new HttpError(400, 'Slug must be 140 characters or fewer.')
  }
  return slug
}

export const listCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT ${CATEGORY_COLUMNS}, COUNT(b.id) AS book_count
       FROM categories c
       LEFT JOIN books b ON b.category_id = c.id
      GROUP BY c.id, c.name, c.slug, c.created_at
      ORDER BY c.name ASC`,
  )

  res.json({ categories: rows.map(toPublicCategory) })
})

export const createCategory = asyncHandler(async (req, res) => {
  const body = req.body ?? {}
  const name = cleanName(body.name)
  const slug = cleanSlug(body.slug, name)

  const [result] = await pool.execute('INSERT INTO categories (name, slug) VALUES (?, ?)', [
    name,
    slug,
  ])

  const [rows] = await pool.execute(
    `SELECT ${CATEGORY_COLUMNS} FROM categories c WHERE c.id = ? LIMIT 1`,
    [result.insertId],
  )

  res.status(201).json({ category: toPublicCategory({ ...rows[0], book_count: 0 }) })
})

export const updateCategory = asyncHandler(async (req, res) => {
  const [existingRows] = await pool.execute(
    'SELECT id, name, slug FROM categories WHERE id = ? LIMIT 1',
    [req.params.id],
  )

  if (existingRows.length === 0) {
    throw new HttpError(404, 'Category not found.')
  }

  const existing = existingRows[0]
  const body = req.body ?? {}
  const name = body.name === undefined ? existing.name : cleanName(body.name)
  const slug = body.slug === undefined ? existing.slug : cleanSlug(body.slug, name)

  await pool.execute('UPDATE categories SET name = ?, slug = ? WHERE id = ?', [
    name,
    slug,
    existing.id,
  ])

  const [rows] = await pool.execute(
    `SELECT ${CATEGORY_COLUMNS} FROM categories c WHERE c.id = ? LIMIT 1`,
    [existing.id],
  )

  res.json({ category: toPublicCategory(rows[0]) })
})

export const deleteCategory = asyncHandler(async (req, res) => {
  const [countRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM books WHERE category_id = ?',
    [req.params.id],
  )

  if (Number(countRows[0].total) > 0) {
    throw new HttpError(409, 'Move or delete the books in this category first.')
  }

  const [result] = await pool.execute('DELETE FROM categories WHERE id = ?', [req.params.id])

  if (result.affectedRows === 0) {
    throw new HttpError(404, 'Category not found.')
  }

  res.status(204).send()
})
