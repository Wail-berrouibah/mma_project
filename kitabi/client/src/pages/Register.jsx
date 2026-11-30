import { Navigate, useNavigate } from 'react-router-dom'
import RegisterForm from '../components/auth/RegisterForm'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()

  if (!loading && isAuthenticated) {
    return <Navigate to="/profile" replace />
  }

  const handleSuccess = () => {
    navigate('/profile', { replace: true })
  }

  return (
    <main className="auth">
      <aside className="auth__aside">
        <div className="brand">
          <span className="brand__mark">K</span>
          <span className="brand__word">Kitabi</span>
        </div>

        <div>
          <p className="eyebrow">Membership</p>
          <h2 className="display">
            Join the
            <br />
            reading room.
          </h2>
          <p className="lede">
            Open a private account to keep a record of every book that has stayed with you.
          </p>
          <ul className="marks">
            <li>Free to open</li>
            <li>Your notes, private</li>
            <li>Cancel anytime</li>
          </ul>
        </div>

        <p className="aside__foot">Vol. I — The Reading Room</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__inner">
          <p className="eyebrow">02 / Register</p>
          <h1 className="title">Create an account</h1>
          <p className="sub">A few details, and your shelves are waiting.</p>
          <RegisterForm onSuccess={handleSuccess} />
        </div>
      </section>
    </main>
  )
}
