import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function SiteHeader() {
  const { isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand brand--link">
          <span className="brand__mark">K</span>
          <span className="brand__word">Kitabi</span>
        </Link>

        <nav className="site-nav">
          <Link to="/">Catalog</Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              {isAdmin && <Link to="/admin">Admin</Link>}
              <button type="button" className="site-nav__button" onClick={handleLogout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register" className="site-nav__cta">
                Join
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
