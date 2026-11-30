import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

let transporter = null

export function smtpConfigured() {
  return Boolean(env.smtp.host)
}

function getTransport() {
  if (!smtpConfigured()) return null
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      ...(env.smtp.user ? { auth: { user: env.smtp.user, pass: env.smtp.pass } } : {}),
    })
  }
  return transporter
}

function appLink(path) {
  return `${env.appUrl.replace(/\/$/, '')}${path}`
}

export function buildVerificationUrl(token) {
  return appLink(`/verify-email?token=${encodeURIComponent(token)}`)
}

export function buildResetUrl(token) {
  return appLink(`/reset-password?token=${encodeURIComponent(token)}`)
}

async function deliver({ to, subject, text, html, previewUrl }) {
  const transport = getTransport()

  if (!transport) {
    console.log(`[mail:dev] ${subject} -> ${to}`)
    console.log(`[mail:dev] ${previewUrl}`)
    return { delivered: false, previewUrl }
  }

  try {
    await transport.sendMail({ from: env.smtp.from, to, subject, text, html })
    return { delivered: true, previewUrl }
  } catch (error) {
    console.error(`[mail] Could not send "${subject}" to ${to}:`, error.message)
    console.log(`[mail:fallback] ${previewUrl}`)
    return { delivered: false, previewUrl }
  }
}

export function sendVerificationEmail(user, token) {
  const url = buildVerificationUrl(token)
  const hours = env.auth.verifyTtlHours

  return deliver({
    to: user.email,
    subject: 'Verify your Kitabi email',
    text: `Hello ${user.name},\n\nConfirm your email to finish setting up your Kitabi account:\n${url}\n\nThis link expires in ${hours} hour(s). If you did not create an account, you can ignore this email.`,
    html: `<p>Hello ${user.name},</p><p>Confirm your email to finish setting up your Kitabi account:</p><p><a href="${url}">Verify my email</a></p><p>This link expires in ${hours} hour(s). If you did not create an account, you can ignore this email.</p>`,
    previewUrl: url,
  })
}

export function sendPasswordResetEmail(user, token) {
  const url = buildResetUrl(token)
  const hours = env.auth.resetTtlHours

  return deliver({
    to: user.email,
    subject: 'Reset your Kitabi password',
    text: `Hello ${user.name},\n\nWe received a request to reset your Kitabi password. Use the link below to choose a new one:\n${url}\n\nThis link expires in ${hours} hour(s). If you did not request this, you can ignore this email.`,
    html: `<p>Hello ${user.name},</p><p>We received a request to reset your Kitabi password:</p><p><a href="${url}">Reset my password</a></p><p>This link expires in ${hours} hour(s). If you did not request this, you can ignore this email.</p>`,
    previewUrl: url,
  })
}
