import mysql from 'mysql2/promise'
import { env } from '../src/config/env.js'

const COLUMNS = [
  { name: 'email_verified_at', definition: 'TIMESTAMP NULL DEFAULT NULL' },
  { name: 'verification_token_hash', definition: 'CHAR(64) NULL DEFAULT NULL' },
  { name: 'verification_expires', definition: 'TIMESTAMP NULL DEFAULT NULL' },
  { name: 'reset_token_hash', definition: 'CHAR(64) NULL DEFAULT NULL' },
  { name: 'reset_expires', definition: 'TIMESTAMP NULL DEFAULT NULL' },
  { name: 'token_version', definition: 'INT UNSIGNED NOT NULL DEFAULT 0' },
]

async function getColumns(connection) {
  const [rows] = await connection.execute(
    `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
    [env.db.database],
  )
  return new Set(rows.map((row) => row.COLUMN_NAME))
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
    const existing = await getColumns(connection)

    if (existing.size === 0) {
      throw new Error('The "users" table was not found. Run "npm run db:init" first.')
    }

    let added = 0

    for (const column of COLUMNS) {
      if (existing.has(column.name)) continue
      await connection.query(
        `ALTER TABLE users ADD COLUMN \`${column.name}\` ${column.definition}`,
      )
      added += 1
    }

    if (added === 0) {
      console.log('Auth columns are already up to date.')
    } else {
      console.log(`Added ${added} auth column(s) to users.`)
    }
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error('Auth migration failed:', error.message)
  process.exit(1)
})
