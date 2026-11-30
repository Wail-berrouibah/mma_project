import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { extractError } from '../services/authService'

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const { verifyEmail, isAuthenticated } = useAuth()
  const [status, setStatus] = useState(token ? 'verifying' : 'error')
  const [message, setMessage] = useState(
    token ? '' : 'This verification link is missing its token.',
  )
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return undefined
    started.current = true

    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error')
        setMessage(
          extractError(err, 'This verification link is invalid or has expired.'),
        )
      })

    return undefined
  }, [token, verifyEmail])

  const footer = (
    <p className="form__foot">
      {isAuthenticated ? (
        <Link to="/profile">Go to your account</Link>
      ) : (
        <Link to="/login">Return to sign in</Link>
      )}
    </p>
  )

  return (
    <AuthLayout
      step="04 / Confirm"
      title={
        status === 'success'
          ? 'Your email is confirmed'
          : status === 'error'
            ? 'We could not confirm this link'
            : 'Confirming your email'
      }
      subtitle={
        status === 'success'
          ? 'Thank you. Your account is fully set up and ready for reading.'
          : status === 'error'
            ? message
            : 'One quiet moment while we check your verification link.'
      }
      asideEyebrow="Membership"
      asideTitle={
        <>
          A place
          <br />
          of your own.
        </>
      }
      asideLede="Verified accounts can keep private notes, manage listings, and revisit every book that has stayed with them."
      asideMarks={['Private shelves', 'Reading notes', 'Quietly yours']}
      footer={footer}
    >
      {status === 'verifying' && (
        <p className="sub">Verifying your email address. This only takes a moment.</p>
      )}

      {status === 'success' && (
        <div className="border border-gold/40 bg-gold/10 px-4 py-3 text-sm leading-relaxed text-ink">
          Your email has been verified. Welcome to the reading room.
        </div>
      )}

      {status === 'error' && (
        <div className="form__error">
          {message} Sign in and request a new verification email from your profile.
        </div>
      )}
    </AuthLayout>
  )
}
