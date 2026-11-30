import { pool } from '../config/db.js'
import { HttpError } from '../utils/httpError.js'
import { verifyToken } from '../utils/token.js'

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const [scheme, token] = header.split(' ')

    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(401, 'Authentication required.')
    }

    let payload
    try {
      payload = verifyToken(token)
    } catch {
      throw new HttpError(401, 'Invalid or expired token.')
    }

    const [rows] = await pool.execute(
      'SELECT id, name, email, role, email_verified_at, token_version, created_at FROM users WHERE id = ? LIMIT 1',
      [payload.sub],
    )

    if (rows.length === 0) {
      throw new HttpError(401, 'User no longer exists.')
    }

    const tokenVersion = Number(payload.ver ?? 0)
    if (tokenVersion !== Number(rows[0].token_version)) {
      throw new HttpError(401, 'Your session has expired. Please sign in again.')
    }

    req.user = rows[0]
    next()
  } catch (error) {
    next(error)
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new HttpError(403, 'Admin access required.'))
  }
  next()
}
