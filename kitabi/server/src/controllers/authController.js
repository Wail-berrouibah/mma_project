import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import { env } from '../config/env.js'
import { asyncHandler, HttpError } from '../utils/httpError.js'
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '../utils/mailer.js'
import { hashOpaqueToken, createOpaqueToken } from '../utils/randomTokens.js'
import { toPublicUser } from '../utils/serializers.js'
import { signToken } from '../utils/token.js'
import {
  normaliseEmail,
  requireEmail,
  requireName,
  requirePassword,
} from '../utils/validators.js'

const BCRYPT_ROUNDS = 12
const USER_COLUMNS =
  'id, name, email, role, email_verified_at, token_version, created_at'

function expiryFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000)
}

async function findUserById(id) {
  const [rows] = await pool.execute(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
    [id],
  )
  return rows[0] || null
}

async function issueVerification(user) {
  const token = createOpaqueToken()
  await pool.execute(
    `UPDATE users
        SET verification_token_hash = ?, verification_expires = ?
      WHERE id = ?`,
    [hashOpaqueToken(token), expiryFromNow(env.auth.verifyTtlHours), user.id],
  )
  await sendVerificationEmail(user, token)
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body ?? {}

  const cleanName = requireName(name)
  const cleanEmail = requireEmail(email)
  const cleanPassword = requirePassword(password)

  const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [
    cleanEmail,
  ])

  if (existing.length > 0) {
    throw new HttpError(409, 'An account with that email already exists.')
  }

  const passwordHash = await bcrypt.hash(cleanPassword, BCRYPT_ROUNDS)
  const verificationToken = createOpaqueToken()

  const [result] = await pool.execute(
    `INSERT INTO users
       (name, email, password_hash, verification_token_hash, verification_expires)
     VALUES (?, ?, ?, ?, ?)`,
    [
      cleanName,
      cleanEmail,
      passwordHash,
      hashOpaqueToken(verificationToken),
      expiryFromNow(env.auth.verifyTtlHours),
    ],
  )

  const row = await findUserById(result.insertId)
  const user = toPublicUser(row)

  await sendVerificationEmail(user, verificationToken)

  res.status(201).json({
    token: signToken(user.id, row.token_version),
    user,
    verificationSent: true,
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {}
  const cleanEmail = normaliseEmail(email)

  if (!cleanEmail || typeof password !== 'string' || password.length === 0) {
    throw new HttpError(400, 'Email and password are required.')
  }

  const [rows] = await pool.execute(
    `SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = ? LIMIT 1`,
    [cleanEmail],
  )

  if (rows.length === 0) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const passwordMatches = await bcrypt.compare(password, rows[0].password_hash)

  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.')
  }

  const user = toPublicUser(rows[0])

  res.json({ token: signToken(user.id, rows[0].token_version), user })
})

export const me = asyncHandler(async (req, res) => {
  res.json({ user: toPublicUser(req.user) })
})

export const logout = asyncHandler(async (req, res) => {
  await pool.execute('UPDATE users SET token_version = token_version + 1 WHERE id = ?', [
    req.user.id,
  ])
  res.json({ message: 'Signed out.' })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body ?? {}
  const current = req.user

  const updates = []
  const params = []
  let emailChanged = false
  let cleanEmail = current.email

  if (name !== undefined) {
    updates.push('name = ?')
    params.push(requireName(name))
  }

  if (email !== undefined) {
    cleanEmail = requireEmail(email)
    if (cleanEmail !== current.email) {
      const [existing] = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
        [cleanEmail, current.id],
      )
      if (existing.length > 0) {
        throw new HttpError(409, 'An account with that email already exists.')
      }
      emailChanged = true
      updates.push('email = ?', 'email_verified_at = NULL')
      params.push(cleanEmail)
    }
  }

  if (updates.length === 0) {
    throw new HttpError(400, 'Nothing to update.')
  }

  params.push(current.id)
  await pool.execute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params)

  const updatedRow = await findUserById(current.id)
  const user = toPublicUser(updatedRow)

  if (emailChanged) {
    await issueVerification(user)
  }

  res.json({ user, verificationSent: emailChanged })
})

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {}

  if (typeof currentPassword !== 'string' || currentPassword.length === 0) {
    throw new HttpError(400, 'Your current password is required.')
  }

  const cleanNewPassword = requirePassword(newPassword)

  const [rows] = await pool.execute(
    'SELECT password_hash, token_version FROM users WHERE id = ? LIMIT 1',
    [req.user.id],
  )

  if (rows.length === 0) {
    throw new HttpError(401, 'User no longer exists.')
  }

  const matches = await bcrypt.compare(currentPassword, rows[0].password_hash)
  if (!matches) {
    throw new HttpError(400, 'Your current password is incorrect.')
  }

  const samePassword = await bcrypt.compare(cleanNewPassword, rows[0].password_hash)
  if (samePassword) {
    throw new HttpError(400, 'Choose a password that is different from the current one.')
  }

  const passwordHash = await bcrypt.hash(cleanNewPassword, BCRYPT_ROUNDS)

  await pool.execute(
    'UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?',
    [passwordHash, req.user.id],
  )

  const updatedRow = await findUserById(req.user.id)

  res.json({
    message: 'Password updated.',
    token: signToken(updatedRow.id, updatedRow.token_version),
    user: toPublicUser(updatedRow),
  })
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body ?? {}
  const cleanEmail = normaliseEmail(email)

  const message = 'If an account exists for that email, a reset link has been sent.'

  if (!cleanEmail) {
    return res.json({ message })
  }

  const [rows] = await pool.execute(
    `SELECT ${USER_COLUMNS} FROM users WHERE email = ? LIMIT 1`,
    [cleanEmail],
  )

  if (rows.length > 0) {
    const user = rows[0]
    const token = createOpaqueToken()
    await pool.execute(
      `UPDATE users SET reset_token_hash = ?, reset_expires = ? WHERE id = ?`,
      [hashOpaqueToken(token), expiryFromNow(env.auth.resetTtlHours), user.id],
    )
    await sendPasswordResetEmail(toPublicUser(user), token)
  }

  res.json({ message })
})

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body ?? {}

  if (typeof token !== 'string' || !token) {
    throw new HttpError(400, 'This reset link is invalid or has expired.')
  }

  const cleanPassword = requirePassword(password)
  const tokenHash = hashOpaqueToken(token)

  const [rows] = await pool.execute(
    `SELECT ${USER_COLUMNS}
       FROM users
      WHERE reset_token_hash = ? AND reset_expires > NOW()
      LIMIT 1`,
    [tokenHash],
  )

  if (rows.length === 0) {
    throw new HttpError(400, 'This reset link is invalid or has expired.')
  }

  const passwordHash = await bcrypt.hash(cleanPassword, BCRYPT_ROUNDS)

  await pool.execute(
    `UPDATE users
        SET password_hash = ?,
            reset_token_hash = NULL,
            reset_expires = NULL,
            token_version = token_version + 1
      WHERE id = ?`,
    [passwordHash, rows[0].id],
  )

  res.json({ message: 'Your password has been reset. You can now sign in.' })
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body ?? {}

  if (typeof token !== 'string' || !token) {
    throw new HttpError(400, 'This verification link is invalid or has expired.')
  }

  const tokenHash = hashOpaqueToken(token)

  const [rows] = await pool.execute(
    `SELECT ${USER_COLUMNS}
       FROM users
      WHERE verification_token_hash = ? AND verification_expires > NOW()
      LIMIT 1`,
    [tokenHash],
  )

  if (rows.length === 0) {
    throw new HttpError(400, 'This verification link is invalid or has expired.')
  }

  await pool.execute(
    `UPDATE users
        SET email_verified_at = NOW(),
            verification_token_hash = NULL,
            verification_expires = NULL
      WHERE id = ?`,
    [rows[0].id],
  )

  const updatedRow = await findUserById(rows[0].id)

  res.json({ message: 'Your email is verified.', user: toPublicUser(updatedRow) })
})

export const resendVerification = asyncHandler(async (req, res) => {
  if (req.user.email_verified_at) {
    return res.json({ message: 'Your email is already verified.', verificationSent: false })
  }

  const user = toPublicUser(req.user)
  await issueVerification(user)

  res.json({ message: 'Verification email sent.', verificationSent: true })
})
