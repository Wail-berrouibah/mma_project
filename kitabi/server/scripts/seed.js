import bcrypt from 'bcryptjs'
import mysql from 'mysql2/promise'
import { env } from '../src/config/env.js'

const CATEGORIES = [
  { name: 'Fiction', slug: 'fiction' },
  { name: 'Non-fiction', slug: 'non-fiction' },
  { name: 'Science', slug: 'science' },
  { name: 'History', slug: 'history' },
  { name: 'Children', slug: 'children' },
]

const BOOKS = [
  {
    category: 'fiction',
    title: 'The Quiet Hours',
    author: 'Amina Reader',
    isbn: '9780000000001',
    description:
      'A slow, luminous novel about a family returning to a coastal town and the stories they carry back with them.',
  },
  {
    category: 'fiction',
    title: 'A Room of Salt',
    author: 'Ilyas Marwan',
    isbn: '9780000000002',
    description:
      'Three strangers share a house for one summer, and every room keeps a secret of its own.',
  },
  {
    category: 'non-fiction',
    title: 'The Art of Noticing',
    author: 'Layla Haddad',
    isbn: '9780000000003',
    description:
      'Essays on attention, memory, and the small rituals that make an ordinary day worth keeping.',
  },
  {
    category: 'science',
    title: 'Small Worlds, Large Questions',
    author: 'Dr. Omar Nasser',
    isbn: '9780000000004',
    description:
      'An accessible tour of the microscopic systems that quietly run the living world.',
  },
  {
    category: 'history',
    title: 'Cities Before Roads',
    author: 'Nadia Farouk',
    isbn: '9780000000005',
    description:
      'A history of early trade towns and the people who stitched distant places together.',
  },
  {
    category: 'children',
    title: 'The Lantern Fox',
    author: 'Samir Kattan',
    isbn: '9780000000006',
    description:
      'A gentle bedtime tale about a fox who lights the path home for anyone who is lost.',
  },
]

function normaliseEmail(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
}

async function seedAdmin(connection) {
  const email = normaliseEmail(env.seed.adminEmail)
  const name = env.seed.adminName
  const password = env.seed.adminPassword

  const [rows] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [
    email,
  ])

  if (rows.length > 0) {
    await connection.execute(
      'UPDATE users SET role = ?, email_verified_at = COALESCE(email_verified_at, NOW()) WHERE id = ?',
      ['admin', rows[0].id],
    )
    console.log(`Admin already existed; ensured admin role for ${email}.`)
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await connection.execute(
    'INSERT INTO users (name, email, password_hash, role, email_verified_at) VALUES (?, ?, ?, ?, NOW())',
    [name, email, passwordHash, 'admin'],
  )
  console.log(`Created admin account: ${email}`)
}

async function seedCategories(connection) {
  const ids = new Map()

  for (const category of CATEGORIES) {
    await connection.execute(
      'INSERT INTO categories (name, slug) VALUES (?, ?) ON DUPLICATE KEY UPDATE slug = slug',
      [category.name, category.slug],
    )
    const [rows] = await connection.execute(
      'SELECT id FROM categories WHERE slug = ? LIMIT 1',
      [category.slug],
    )
    if (rows.length > 0) ids.set(category.slug, rows[0].id)
  }

  console.log(`Ensured ${CATEGORIES.length} categories.`)
  return ids
}

async function seedBooks(connection, categoryIds) {
  let created = 0

  for (const book of BOOKS) {
    const categoryId = categoryIds.get(book.category)
    if (!categoryId) continue

    const [rows] = await connection.execute(
      'SELECT id FROM books WHERE title = ? AND category_id = ? LIMIT 1',
      [book.title, categoryId],
    )

    if (rows.length > 0) continue

    await connection.execute(
      `INSERT INTO books (category_id, title, author, isbn, description, cover_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [categoryId, book.title, book.author, book.isbn, book.description, null],
    )
    created += 1
  }

  console.log(`Added ${created} new sample book(s).`)
}

async function seedListings(connection) {
  const email = normaliseEmail(env.seed.adminEmail)
  const [adminRows] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [
    email,
  ])

  if (adminRows.length === 0) return

  const sellerId = adminRows[0].id
  const titles = BOOKS.map((book) => book.title)
  const [books] = await connection.query(
    'SELECT id, title FROM books WHERE title IN (?) ORDER BY id ASC',
    [titles],
  )

  let created = 0

  for (const [index, book] of books.entries()) {
    const [existing] = await connection.execute(
      'SELECT id FROM listings WHERE book_id = ? LIMIT 1',
      [book.id],
    )

    if (existing.length > 0) continue

    const format = index % 5 === 4 ? 'digital' : 'physical'
    const condition = index % 3 === 0 ? 'new' : 'used'
    const price = (12 + (index % 6) * 2.5).toFixed(2)
    const stock = format === 'digital' ? 10 : 1 + (index % 3)
    const exchangeable = format === 'physical' && index % 2 === 0
    const views = 12 + ((index * 17) % 90)

    await connection.execute(
      `INSERT INTO listings
         (user_id, book_id, price, \`condition\`, format, stock, status, exchangeable, views)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sellerId,
        book.id,
        price,
        condition,
        format,
        stock,
        'active',
        exchangeable ? 1 : 0,
        views,
      ],
    )
    created += 1
  }

  console.log(`Added ${created} sample listing(s) for the admin account.`)
}

async function main() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
  })

  try {
    await seedAdmin(connection)
    const categoryIds = await seedCategories(connection)
    await seedBooks(connection, categoryIds)
    await seedListings(connection)
    console.log('Seed complete.')
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error('Seeding failed:', error.message)
  console.error('Make sure the database exists by running "npm run db:init" first.')
  process.exit(1)
})
