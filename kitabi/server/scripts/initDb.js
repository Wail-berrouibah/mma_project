import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import { env } from '../src/config/env.js'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const schemaPath = path.join(currentDir, '..', 'src', 'db', 'schema.sql')

async function main() {
  const schema = await fs.readFile(schemaPath, 'utf8')

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  })

  try {
    console.warn(
      'This rebuilds the schema and drops existing tables (users, books, orders, ...).',
    )
    await connection.query(schema)
    console.log(`Database "${env.db.database}" is ready.`)
    console.log('Run "npm run db:seed" to create an admin and sample catalog data.')
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error('Database initialisation failed:', error.message)
  process.exit(1)
})
