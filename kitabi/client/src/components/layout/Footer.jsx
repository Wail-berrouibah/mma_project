import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'

const EXPLORE = [
  { label: 'Browse the shelves', to: '/books' },
  { label: 'Categories', to: '/categories' },
  { label: 'Digital library', to: '/digital' },
  { label: 'Book exchange', to: '/exchange' },
  { label: 'Sell a book', to: '/seller' },
]

const ACCOUNT = [
  { label: 'Sign in', to: '/login' },
  { label: 'Create an account', to: '/register' },
  { label: 'My account', to: '/profile' },
  { label: 'My orders', to: '/profile' },
  { label: 'Seller dashboard', to: '/seller' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setJoined(true)
    setEmail('')
  }

  return (
    <footer className="mt-24 border-t border-ink bg-ink text-cream">
      <div className="container-editorial py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
          <div>
            <Link to="/" className="flex items-center gap-3" aria-label="Kitabi home">
              <span className="grid h-10 w-10 place-items-center border border-cream/25 font-display text-xl leading-none">
                K
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-[1.6rem] leading-none tracking-wide">Kitabi</span>
                <span className="mt-1.5 text-[0.66rem] uppercase tracking-wider2 text-cream/50">
                  The private library
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/65">
              A considered marketplace for readers, sellers, bookstores, and publishers.
              Discover, collect, exchange, and pass books on.
            </p>

            <div className="mt-8">
              <p className="text-[0.66rem] uppercase tracking-label text-cream/50">
                A letter, occasionally
              </p>
              {joined ? (
                <p className="mt-3 flex items-center gap-2 text-sm text-gold">
                  You&rsquo;re on the list. Welcome to the reading room.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-3 flex items-center border-b border-cream/25">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Your email address"
                    aria-label="Email address"
                    className="w-full bg-transparent py-3 text-sm font-normal text-cream outline-none placeholder:text-cream/35"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="grid h-9 w-9 shrink-0 place-items-center text-cream/60 transition-colors hover:text-gold"
                  >
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div>
            <p className="text-[0.66rem] uppercase tracking-label text-cream/45">Explore</p>
            <ul className="mt-5 space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-[0.9rem] font-normal text-cream/75 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.66rem] uppercase tracking-label text-cream/45">Account</p>
            <ul className="mt-5 space-y-3">
              {ACCOUNT.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-[0.9rem] font-normal text-cream/75 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[0.66rem] uppercase tracking-label text-cream/45">The reading room</p>
            <ul className="mt-5 space-y-4 text-[0.9rem] font-normal text-cream/75">
              <li className="flex items-start gap-3">
                <MapPin size={15} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold" />
                <span>
                  14 Via dei Libri
                  <br />
                  Florence, Italy
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={15} strokeWidth={1.5} className="shrink-0 text-gold" />
                <a href="mailto:hello@kitabi.local" className="transition-colors hover:text-gold">
                  hello@kitabi.local
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={15} strokeWidth={1.5} className="shrink-0 text-gold" />
                <span>+39 055 000 0000</span>
              </li>
            </ul>
            <p className="mt-5 text-[0.68rem] uppercase tracking-label text-cream/35">
              Mon&ndash;Sat &middot; 9&ndash;18
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-cream/15 pt-6 text-[0.66rem] uppercase tracking-label text-cream/40 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} Kitabi. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/contact" className="transition-colors hover:text-gold">
              Contact
            </Link>
            <Link to="/exchange" className="transition-colors hover:text-gold">
              How exchange works
            </Link>
            <span>Designed for readers</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
