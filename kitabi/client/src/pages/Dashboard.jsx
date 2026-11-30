import { Link } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <>
      <SiteHeader />
      <main className="dash">
        <section className="dash__main">
          <p className="eyebrow">Your account</p>
          <h1 className="dash__title">
            {user?.name ? `Welcome, ${user.name}` : 'The Reading Room'}
          </h1>
          <p className="sub">Your account details, in one quiet place.</p>

          <div className="dash__grid">
            <div className="dash__cell">
              <p className="cell__label">Name</p>
              <p className="cell__value">{user?.name || '—'}</p>
            </div>
            <div className="dash__cell">
              <p className="cell__label">Email</p>
              <p className="cell__value">{user?.email || '—'}</p>
            </div>
            <div className="dash__cell">
              <p className="cell__label">Member since</p>
              <p className="cell__value">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
              </p>
            </div>
            <div className="dash__cell">
              <p className="cell__label">Role</p>
              <p className="cell__value">
                {user?.role === 'admin' ? 'Administrator' : 'Reader'}
              </p>
            </div>
          </div>

          <div className="dash__empty">
            <p>Browse the shared catalog to discover your next book.</p>
            <Link to="/" className="btn btn--inline dash__cta">
              Open the catalog
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
