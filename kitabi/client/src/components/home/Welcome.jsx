import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SearchBar from '../common/SearchBar'
import FeaturedBook from '../books/FeaturedBook'
import { ButtonLink } from '../common/Button'

const STATS = [
  { value: '12,400', label: 'Titles' },
  { value: '320', label: 'Sellers' },
  { value: '46', label: 'Countries' },
]

export default function Welcome({ featuredBook }) {
  const [term, setTerm] = useState('')
  const navigate = useNavigate()

  const handleSearch = (value) => {
    const query = String(value || '').trim()
    navigate(query ? `/books?q=${encodeURIComponent(query)}` : '/books')
  }

  return (
    <section className="relative overflow-hidden border-b border-ink-18">
      <div className="container-editorial grid items-center gap-14 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
        <div className="animate-fade-up">
          <p className="eyebrow-ed flex items-center gap-3">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            The private library &middot; Vol. I
          </p>

          <h1 className="display-ed mt-6 text-[clamp(3rem,7vw,5.4rem)]">
            Books, quietly
            <span className="block italic text-gold">collected.</span>
          </h1>

          <p className="mt-7 max-w-lg text-base font-normal leading-relaxed text-ink-80">
            A considered marketplace for readers, sellers, bookstores, and publishers.
            Discover new voices, pass on the books you have loved, and keep the shelves turning.
          </p>

          <div className="mt-8 max-w-xl">
            <SearchBar
              value={term}
              onChange={setTerm}
              onSubmit={handleSearch}
              size="lg"
              placeholder="Search by title, author, or ISBN"
            />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <ButtonLink to="/books">
              Browse the shelves
              <ArrowRight size={14} strokeWidth={1.6} />
            </ButtonLink>
            <ButtonLink to="/seller" variant="outline">
              Sell a book
            </ButtonLink>
          </div>

          <dl className="mt-11 grid max-w-lg grid-cols-3 gap-6 border-t border-ink-18 pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[0.66rem] uppercase tracking-label text-ink-55">{stat.label}</dt>
                <dd className="numeric-ed mt-2 text-2xl leading-none">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <FeaturedBook book={featuredBook} />
        </div>
      </div>
    </section>
  )
}
