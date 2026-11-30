import 'dotenv/config'

function required(key) {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'kitabi',
  },
  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  appUrl: process.env.APP_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Kitabi <no-reply@kitabi.local>',
  },
  auth: {
    verifyTtlHours: Number(process.env.VERIFY_TTL_HOURS || 24),
    resetTtlHours: Number(process.env.RESET_TTL_HOURS || 1),
  },
  seed: {
    adminName: process.env.ADMIN_NAME || 'Kitabi Admin',
    adminEmail: process.env.ADMIN_EMAIL || 'admin@kitabi.local',
    adminPassword: process.env.ADMIN_PASSWORD || 'admin12345',
  },
}
