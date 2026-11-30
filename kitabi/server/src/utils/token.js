import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function signToken(userId, tokenVersion = 0) {
  return jwt.sign({ sub: String(userId), ver: Number(tokenVersion) || 0 }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  })
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret)
}
