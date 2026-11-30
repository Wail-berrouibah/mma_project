import rateLimit from 'express-rate-limit'

const baseOptions = {
  standardHeaders: 'draft-8',
  legacyHeaders: false,
}

export const authLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: { message: 'Too many requests. Please try again in a few minutes.' },
})

export const credentialLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
})

export const recoveryLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many requests. Please try again later.' },
})
