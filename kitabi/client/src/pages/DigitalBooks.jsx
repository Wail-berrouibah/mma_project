import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookMarked, Clock, Globe, ShieldCheck } from 'lucide-react'
import BookGrid from '../components/books/BookGrid'
import Loader from '../components/common/Loader'
import ErrorState from '../components/common/ErrorState'
import { ButtonLink } from '../components/common/Button'
import { fetchBooks } from '../services/dataService'

const FEATURES = [
  {
    icon: Clock,
    title: 'Delivered at once',
    text: 'Your download link appears the moment checkout is complete.',
  },
  {
    icon: Globe,
    title: 'Read anywhere',
    text: 'Open on your phone, tablet, or e-reader, in any country.',
  },
  {
    icon: ShieldCheck,
    title: 'Yours to keep',
    text: 'No subscriptions and no expiry. The file stays in your library.',
  },
]

export default function DigitalBooks() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await fetchBooks({ format: 'digital', sort: 'rating', limit: 12 })
      setBooks(result.books)
    } catch (err) {
      setError(err?.message || 'Unable to open the digital library.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <section className="border-b border-ink-18 bg-cream-soft">
        <div className="container-editorial grid gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div>
            <p className="eyebrow-ed">The digital library</p>
            <h1 className="display-ed mt-4 text-[clamp(2.8rem,6vw,4.8rem)]">
              Read now,
              <span className="block italic text-gold">anywhere.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-ink-80">
              A growing shelf of digital editions from independent publishers and authors.
              Instant delivery, no subscription, and a file that is entirely yours.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/books?format=digital">
                Browse all digital
                <ArrowRight size={14} strokeWidth={1.6} />
              </ButtonLink>
              <ButtonLink to="/contact" variant="outline">
                Ask about an edition
              </ButtonLink>
            </div>
          </div>

          <div className="border border-ink bg-ink p-7 text-cream sm:p-9">
            <div className="flex items-center gap-3 border-b border-cream/15 pb-5">
              <span className="grid h-10 w-10 place-items-center border border-gold/40 text-gold">
                <BookMarked size={18} strokeWidth={1.4} />
              </span>
              <div>
                <p className="text-[0.66rem] uppercase tracking-label text-cream/45">
                  In your library
                </p>
                <p className="mt-1 font-display text-xl leading-none">Digital editions</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon
                return (
                  <div key={feature.title} className="flex items-start gap-3">
                    <Icon size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-gold" />
                    <div>
                      <p className="text-[0.66rem] font-medium uppercase tracking-label text-cream">
                        {feature.title}
                      </p>
                      <p className="mt-1 text-[0.78rem] font-normal leading-relaxed text-cream/60">
                        {feature.text}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="container-editorial py-12 lg:py-16">
        <div className="flex flex-col gap-4 border-b border-ink-18 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow-ed">On the digital shelf</p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight">
              New and noteworthy
            </h2>
          </div>
          <Link to="/books?format=digital" className="link-ed">
            See every digital title
            <ArrowRight size={13} strokeWidth={1.6} />
          </Link>
        </div>

        <div className="mt-8">
          {error ? (
            <ErrorState message={error} onRetry={load} />
          ) : loading ? (
            <Loader label="Opening the digital shelf" />
          ) : (
            <BookGrid books={books} />
          )}
        </div>

        <div className="mt-16 grid gap-4 border-t border-ink-18 pt-10 sm:grid-cols-3">
          {[
            { label: 'Formats', value: 'EPUB & PDF' },
            { label: 'Delivery', value: 'Instant' },
            { label: 'Ownership', value: 'Lifetime' },
          ].map((item) => (
            <div key={item.label} className="border border-ink-18 bg-cream-soft p-5">
              <p className="text-[0.66rem] uppercase tracking-label text-ink-55">{item.label}</p>
              <p className="mt-2 font-display text-2xl leading-none">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
