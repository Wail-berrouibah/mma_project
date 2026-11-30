import { Navigate, useNavigate } from 'react-router-dom'
import LoginForm from '../components/auth/LoginForm'
import { useAuth } from '../context/AuthContext'

export default function Login() {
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
          <p className="eyebrow">The Private Library</p>
          <h2 className="display">
            Books, quietly
            <br />
            collected.
          </h2>
          <p className="lede">
            A considered home for the books you keep returning to — annotated, shelved,
            and entirely your own.
          </p>
          <ul className="marks">
            <li>Curated shelves</li>
            <li>Reading notes</li>
            <li>Quietly yours</li>
          </ul>
        </div>

        <p className="aside__foot">Vol. I — The Reading Room</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__inner">
          <p className="eyebrow">01 / Sign in</p>
          <h1 className="title">Welcome back</h1>
          <p className="sub">Enter your details to return to your collection.</p>
          <LoginForm onSuccess={handleSuccess} />
        </div>
      </section>
    </main>
  )
}
