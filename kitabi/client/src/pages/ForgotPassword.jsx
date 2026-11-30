import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { extractError, forgotPassword } from '../services/authService'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Email is required.')
      return
    }

    setSubmitting(true)
    try {
      await forgotPassword({ email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(extractError(err, 'Unable to send a reset link right now.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      step="03 / Reset"
      title="Forgot your password?"
      subtitle="Enter your email and we will send a quiet link to choose a new one."
      asideEyebrow="A gentle reset"
      asideTitle={
        <>
          Lost the key
          <br />
          to the shelves.
        </>
      }
      asideLede="We will email you a private link so you can set a new password and return to your reading."
      asideMarks={['Secure link', 'Expires quickly', 'Your data stays yours']}
      footer={
        <p className="form__foot">
          Remembered it? <Link to="/login">Return to sign in</Link>
        </p>
      }
    >
      {sent ? (
        <div className="border border-gold/40 bg-gold/10 px-4 py-3 text-sm leading-relaxed text-ink">
          If an account exists for <strong>{email.trim()}</strong>, a reset link is on its
          way. Check your inbox (and spam folder) for the next hour.
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {error && <div className="form__error">{error}</div>}

          <div className="field">
            <label className="field__label" htmlFor="email">
              Email address
            </label>
            <div className="field__control">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Sending link' : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
