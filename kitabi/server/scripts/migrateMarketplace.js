import mysql from 'mysql2/promise'
import { env } from '../src/config/env.js'

const TABLES = {
  listings: {
    columns: [
      { name: 'format', definition: "ENUM('physical', 'digital') NOT NULL DEFAULT 'physical'" },
      { name: 'exchangeable', definition: 'TINYINT(1) NOT NULL DEFAULT 1' },
      { name: 'views', definition: 'INT UNSIGNED NOT NULL DEFAULT 0' },
    ],
    alters: [
      "MODIFY COLUMN `condition` ENUM('new', 'used', 'like_new', 'good', 'fair', 'poor') NOT NULL DEFAULT 'good'",
      "MODIFY COLUMN status ENUM('active', 'sold', 'inactive', 'draft') NOT NULL DEFAULT 'active'",
    ],
  },
  orders: {
    columns: [
      { name: 'reference', definition: 'VARCHAR(20) NULL DEFAULT NULL' },
      { name: 'subtotal', definition: 'DECIMAL(10, 2) NOT NULL DEFAULT 0' },
      { name: 'shipping_fee', definition: 'DECIMAL(10, 2) NOT NULL DEFAULT 0' },
      { name: 'shipping_name', definition: 'VARCHAR(160) NULL DEFAULT NULL' },
      { name: 'shipping_email', definition: 'VARCHAR(190) NULL DEFAULT NULL' },
      { name: 'shipping_phone', definition: 'VARCHAR(40) NULL DEFAULT NULL' },
      { name: 'shipping_address', definition: 'VARCHAR(255) NULL DEFAULT NULL' },
      { name: 'shipping_city', definition: 'VARCHAR(120) NULL DEFAULT NULL' },
      { name: 'shipping_postal', definition: 'VARCHAR(40) NULL DEFAULT NULL' },
      { name: 'shipping_country', definition: 'VARCHAR(120) NULL DEFAULT NULL' },
    ],
    alters: [],
  },
}

async function getColumns(connection, table) {
  const [rows] = await connection.execute(
    `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
    [env.db.database, table],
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
    let added = 0

    for (const [table, config] of Object.entries(TABLES)) {
      const existing = await getColumns(connection, table)

      if (existing.size === 0) {
        throw new Error(
          `The "${table}" table was not found. Run "npm run db:init" first.`,
        )
      }

      for (const column of config.columns) {
        if (existing.has(column.name)) continue
        await connection.query(
          `ALTER TABLE \`${table}\` ADD COLUMN \`${column.name}\` ${column.definition}`,
        )
        added += 1
      }

      for (const statement of config.alters) {
        await connection.query(`ALTER TABLE \`${table}\` ${statement}`)
      }
    }

    if (added === 0) {
      console.log('Marketplace columns are already up to date.')
    } else {
      console.log(`Added ${added} marketplace column(s).`)
    }
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error('Marketplace migration failed:', error.message)
  process.exit(1)
})
