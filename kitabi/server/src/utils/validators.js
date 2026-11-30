import { HttpError } from './httpError.js'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 8

export function normaliseEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

export function requireName(value) {
  const clean = typeof value === 'string' ? value.trim() : ''
  if (!clean) throw new HttpError(400, 'Name is required.')
  if (clean.length > 120) throw new HttpError(400, 'Name must be 120 characters or fewer.')
  return clean
}

export function requireEmail(value) {
  const clean = normaliseEmail(value)
  if (!EMAIL_PATTERN.test(clean)) throw new HttpError(400, 'Enter a valid email address.')
  if (clean.length > 190) throw new HttpError(400, 'Email must be 190 characters or fewer.')
  return clean
}

export function requirePassword(value) {
  if (typeof value !== 'string' || value.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
  }
  if (value.length > 200) {
    throw new HttpError(400, 'Password must be 200 characters or fewer.')
  }
  return value
}
