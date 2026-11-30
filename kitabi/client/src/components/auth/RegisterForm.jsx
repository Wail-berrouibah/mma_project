import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractError } from '../../services/authService'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterForm({ onSuccess }) {
  const { register } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.'
    if (!EMAIL_PATTERN.test(form.email.trim())) return 'Enter a valid email address.'
    if (form.password.length < 8) return 'Password must be at least 8 characters.'
    if (form.password !== form.confirmPassword) return 'Passwords do not match.'
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      onSuccess?.()
    } catch (err) {
      setError(extractError(err, 'Unable to create your account.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <div className="form__error">{error}</div>}

      <div className="field">
        <label className="field__label" htmlFor="name">
          Full name
        </label>
        <div className="field__control">
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Doe"
            value={form.name}
            onChange={handleChange}
          />
        </div>
      </div>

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
            value={form.email}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="password">
          Password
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
        {submitting ? 'Creating account' : 'Create account'}
      </button>

      <p className="mt-4 text-[0.82rem] leading-relaxed text-ink-55">
        We will email you a link to verify your address and confirm your account.
      </p>

      <p className="form__foot">
        Already a member? <Link to="/login">Sign in</Link>
      </p>
    </form>
  )
}
