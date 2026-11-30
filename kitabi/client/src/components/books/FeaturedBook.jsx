import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus } from 'lucide-react'
import Cover from './Cover'
import Rating from '../common/Rating'
import { ButtonLink } from '../common/Button'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../lib/utils'

export default function FeaturedBook({ book }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1400)
    return () => window.clearTimeout(timer)
  }, [added])

  if (!book) return null

  return (
    <div className="relative">
      <span className="absolute -inset-2.5 border border-gold-30 sm:-inset-3" aria-hidden="true" />

      <div className="relative grid gap-6 border border-ink-18 bg-cream-soft p-5 sm:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)] sm:p-7">
        <Link to={`/books/${book.id}`} className="group relative block">
          <Cover
            book={book}
            className="transition-transform duration-700 ease-editorial group-hover:-translate-y-1.5"
          />
        </Link>

        <div className="flex flex-col justify-between">
          <div>
            <p className="eyebrow-ed">Editor&rsquo;s pick</p>
            <h2 className="mt-3 font-display text-[clamp(1.8rem,3vw,2.5rem)] leading-[1.02]">
              {book.title}
            </h2>
            <p className="mt-2 text-[0.66rem] uppercase tracking-[0.18em] text-ink-55">
              {book.author}
            </p>
            <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-ink-80">
              {book.description}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-ink-18 pt-4">
            <Rating value={book.ratingAverage} count={book.reviewCount} size="sm" />
              <span className="numeric-ed text-2xl leading-none">{formatPrice(book.price)}</span>
          </div>

          <div className="mt-4 flex gap-2">
            <ButtonLink to={`/books/${book.id}`} variant="primary" size="sm" className="flex-1">
              View book
            </ButtonLink>
            <button
              type="button"
              onClick={() => {
                addItem(book)
                setAdded(true)
              }}
              aria-label={`Add ${book.title} to cart`}
              className="grid h-9 w-9 place-items-center rounded-xs border border-ink-28 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-cream"
            >
              {added ? <Check size={15} /> : <Plus size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
