import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { extractError, resetPassword } from '../services/authService'

const MIN_PASSWORD_LENGTH = 8

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await resetPassword({ token, password: form.password })
      setDone(true)
    } catch (err) {
      setError(extractError(err, 'This reset link is invalid or has expired.'))
    } finally {
      setSubmitting(false)
    }
  }

  const footer = (
    <p className="form__foot">
      <Link to="/login">Return to sign in</Link>
    </p>
  )

  if (!token) {
    return (
      <AuthLayout
        step="03 / Reset"
        title="This link is incomplete"
        subtitle="The reset link is missing its token, so it cannot be used."
        asideEyebrow="A gentle reset"
        asideTitle={
          <>
            A link
            <br />
            gone quiet.
          </>
        }
        asideLede="Request a fresh reset email and we will send a new link to your inbox."
        footer={footer}
      >
        <div className="form__error">
          This reset link is invalid or has expired. Request a new one below.
        </div>
        <Link to="/forgot-password" className="btn btn--inline">
          Request a new link
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      step="03 / Reset"
      title="Choose a new password"
      subtitle="Pick something memorable and at least eight characters long."
      asideEyebrow="A gentle reset"
      asideTitle={
        <>
          A new key
          <br />
          for the room.
        </>
      }
      asideLede="Once you save a new password, any older sessions are signed out for safety."
      asideMarks={['Eight characters or more', 'Older sessions end', 'Back to your shelves']}
      footer={footer}
    >
      {done ? (
        <div className="border border-gold/40 bg-gold/10 px-4 py-3 text-sm leading-relaxed text-ink">
          Your password has been reset. You can now sign in with your new password.
          <Link to="/login" className="link-ed mt-3 justify-start">
            Go to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="form__error">{error}</div>}

          <div className="field">
            <label className="field__label" htmlFor="password">
              New password
            </label>
            <div className="field__control">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="reveal"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="confirmPassword">
              Confirm password
            </label>
            <div className="field__control">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Saving password' : 'Save new password'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
