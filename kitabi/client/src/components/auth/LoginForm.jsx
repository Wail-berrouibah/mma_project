import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { extractError } from '../../services/authService'

export default function LoginForm({ onSuccess }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.email.trim()) {
      setError('Email is required.')
      return
    }
    if (!form.password) {
      setError('Password is required.')
      return
    }

    setSubmitting(true)
    try {
      await login({ email: form.email.trim(), password: form.password })
      onSuccess?.()
    } catch (err) {
      setError(extractError(err, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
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
            autoComplete="current-password"
            placeholder="••••••••"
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

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? 'Signing in' : 'Sign in'}
      </button>

      <p className="mt-4 text-right text-[0.82rem]">
        <Link
          to="/forgot-password"
          className="text-ink underline decoration-gold underline-offset-4 transition-colors hover:text-gold"
        >
          Forgot your password?
        </Link>
      </p>

      <p className="form__foot">
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </form>
  )
}
