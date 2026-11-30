import app from './app.js'
import { testConnection } from './config/db.js'
import { env } from './config/env.js'

async function start() {
  try {
    await testConnection()
    console.log('Connected to MySQL.')
  } catch (error) {
    console.error('Unable to connect to MySQL:', error.message)
    console.error('Check the DB_* values in server/.env and run "npm run db:init".')
    process.exit(1)
  }

  app.listen(env.port, () => {
    console.log(`Kitabi API listening on http://localhost:${env.port}`)
  })
}

start()
