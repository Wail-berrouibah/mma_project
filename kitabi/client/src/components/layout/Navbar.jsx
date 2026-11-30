import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { extractError } from '../../services/authService'
import { cn } from '../../lib/utils'
import SearchBar from '../common/SearchBar'
import { ButtonLink } from '../common/Button'

const LINKS = [
  { label: 'Discover', to: '/', end: true },
  { label: 'Books', to: '/books' },
  { label: 'Categories', to: '/categories' },
  { label: 'Digital', to: '/digital' },
  { label: 'Exchange', to: '/exchange' },
  { label: 'Sell a Book', to: '/seller' },
]

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout, resendVerification } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [verifyState, setVerifyState] = useState({ sending: false, message: '' })

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  const submitSearch = (value) => {
    const query = String(value || '').trim()
    navigate(query ? `/books?q=${encodeURIComponent(query)}` : '/books')
    setSearchOpen(false)
    setMenuOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/', { replace: true })
  }

  const handleResendVerification = async () => {
    setVerifyState({ sending: true, message: '' })
    try {
      const data = await resendVerification()
      setVerifyState({
        sending: false,
        message: data?.message || 'Verification email sent.',
      })
    } catch (error) {
      setVerifyState({
        sending: false,
        message: extractError(error, 'Could not send the email. Please try again.'),
      })
    }
  }

  const navClass = ({ isActive }) =>
    cn(
      'relative py-1 text-[0.66rem] font-medium uppercase tracking-label transition-colors duration-300 hover:text-ink',
      isActive ? 'text-ink' : 'text-ink-55',
    )

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-cream">
        <div className="container-editorial flex h-9 items-center justify-between gap-4 text-[0.66rem] uppercase tracking-wider2">
          <span className="truncate">Independent booksellers &middot; Est. 2026</span>
          <span className="hidden sm:block">Complimentary delivery over $35</span>
          <Link to="/exchange" className="flex shrink-0 items-center gap-1.5 transition-colors hover:text-gold">
            Book exchange <ArrowRight size={11} strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      <div className="border-b border-ink-18 bg-cream/95 backdrop-blur-sm">
        <div className="container-editorial flex h-[4.5rem] items-center justify-between gap-5">
          <Link to="/" className="group flex shrink-0 items-center gap-3" aria-label="Kitabi home">
            <span className="grid h-10 w-10 place-items-center border border-ink/25 bg-cream-soft font-display text-xl leading-none text-ink transition-colors duration-300 group-hover:border-gold">
              K
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.6rem] leading-none tracking-wide">Kitabi</span>
              <span className="mt-1.5 hidden text-[0.66rem] uppercase tracking-wider2 text-ink-55 sm:block">
                The private library
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 xl:flex xl:gap-7" aria-label="Primary">
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-xs text-ink-80 transition-colors hover:text-ink"
              aria-label={searchOpen ? 'Close search' : 'Open search'}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <X size={18} strokeWidth={1.5} /> : <Search size={18} strokeWidth={1.5} />}
            </button>

            <Link
              to="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-xs text-ink-80 transition-colors hover:text-ink"
              aria-label={`Shopping bag, ${count} item${count === 1 ? '' : 's'}`}
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {count > 0 && (
                <span className="numeric-ed absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.56rem] font-medium leading-none text-ink">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden items-center gap-1 xl:flex">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="px-2 text-[0.66rem] font-medium uppercase tracking-label text-ink-55 transition-colors hover:text-ink"
                  >
                    Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-xs px-2 py-2 text-[0.66rem] font-medium uppercase tracking-label text-ink-80 transition-colors hover:text-ink"
                >
                  <User size={16} strokeWidth={1.5} />
                  <span className="hidden xl:inline">{user?.name?.split(' ')[0] || 'Account'}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="grid h-10 w-10 place-items-center rounded-xs text-ink-55 transition-colors hover:text-rust"
                  aria-label="Sign out"
                >
                  <LogOut size={16} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-3 xl:flex">
                <Link
                  to="/login"
                  className="text-[0.66rem] font-medium uppercase tracking-label text-ink-55 transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
                <ButtonLink to="/register" variant="outline" size="sm">
                  Join
                </ButtonLink>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-10 w-10 place-items-center rounded-xs text-ink-80 transition-colors hover:text-ink xl:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        {isAuthenticated && user && !user.emailVerified && (
          <div className="border-t border-gold/30 bg-gold/10">
            <div className="container-editorial flex flex-col gap-2 py-2 text-[0.7rem] text-ink sm:flex-row sm:items-center sm:justify-between">
              <span>Please verify your email to finish setting up your account.</span>
              <div className="flex items-center gap-3">
                {verifyState.message && (
                  <span className="text-ink-55">{verifyState.message}</span>
                )}
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={verifyState.sending}
                  className="shrink-0 border-b border-gold text-[0.66rem] font-medium uppercase tracking-label text-ink transition-colors hover:text-gold disabled:opacity-50"
                >
                  {verifyState.sending ? 'Sending…' : 'Resend email'}
                </button>
              </div>
            </div>
          </div>
        )}

        {searchOpen && (
          <div className="border-t border-ink-18 bg-cream-soft">
            <div className="container-editorial py-4">
              <SearchBar
                value={term}
                onChange={setTerm}
                onSubmit={submitSearch}
                autoFocus
                size="lg"
              />
            </div>
          </div>
        )}

        {menuOpen && (
          <div className="border-t border-ink-18 bg-cream xl:hidden">
            <div className="container-editorial max-h-[calc(100vh-7.5rem)] overflow-y-auto py-6">
              <SearchBar value={term} onChange={setTerm} onSubmit={submitSearch} size="lg" />

              <nav className="mt-6" aria-label="Mobile">
                {LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between border-b border-ink-08 py-4 font-display text-2xl transition-colors',
                        isActive ? 'text-ink' : 'text-ink-80 hover:text-gold',
                      )
                    }
                  >
                    {link.label}
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </NavLink>
                ))}
              </nav>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isAuthenticated ? (
                  <>
                    <ButtonLink to="/profile" variant="outline" size="sm">
                      My account
                    </ButtonLink>
                    {isAdmin && (
                      <ButtonLink to="/admin" variant="ghost" size="sm">
                        Admin
                      </ButtonLink>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn-ed-ghost text-rust"
                    >
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <ButtonLink to="/login" variant="outline" size="sm">
                      Sign in
                    </ButtonLink>
                    <ButtonLink to="/register" size="sm">
                      Join Kitabi
                    </ButtonLink>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
