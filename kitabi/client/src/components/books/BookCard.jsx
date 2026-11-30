import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus } from 'lucide-react'
import Cover from './Cover'
import Badge from '../common/Badge'
import Rating from '../common/Rating'
import { useCart } from '../../context/CartContext'
import { cn, conditionLabel, formatPrice } from '../../lib/utils'

export default function BookCard({ book, className, style }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const available =
    Number(book.price) > 0 &&
    (book.stock === undefined || book.stock === null || Number(book.stock) > 0)

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1400)
    return () => window.clearTimeout(timer)
  }, [added])

  const handleAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!available) return
    addItem(book)
    setAdded(true)
  }

  return (
    <article className={cn('group flex flex-col', className)} style={style}>
      <div className="relative">
        <Link
          to={`/books/${book.id}`}
          className="block overflow-hidden border border-ink-18 bg-cream-soft transition-colors duration-500 ease-editorial group-hover:border-ink-28"
        >
          <Cover
            book={book}
            className="transition-transform duration-700 ease-editorial group-hover:-translate-y-1.5"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          <Badge tone={book.condition === 'used' ? 'used' : 'new'}>
            {conditionLabel(book.condition)}
          </Badge>
          {book.format === 'digital' && <Badge tone="digital">Digital</Badge>}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!available}
          aria-label={available ? `Add ${book.title} to cart` : `${book.title} is unavailable`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xs border border-ink-18 bg-cream/90 text-ink transition-all duration-300 ease-editorial hover:border-ink hover:bg-ink hover:text-cream disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink-18 disabled:hover:bg-cream/90 disabled:hover:text-ink lg:opacity-0 lg:group-hover:opacity-100"
        >
          {added ? <Check size={15} strokeWidth={1.6} /> : <Plus size={15} strokeWidth={1.6} />}
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-2 text-[0.66rem] uppercase tracking-label text-ink-55">
          <span className="truncate">{book.category?.name || 'Book'}</span>
          {book.exchangeable && <span className="shrink-0 text-rust">Exchange</span>}
        </div>

        <h3 className="mt-2 font-display text-xl leading-[1.12]">
          <Link to={`/books/${book.id}`} className="transition-colors hover:text-gold">
            {book.title}
          </Link>
        </h3>

        <p className="mt-1.5 text-[0.68rem] uppercase tracking-[0.16em] text-ink-55">
          {book.author || 'Unknown author'}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <Rating value={book.ratingAverage} count={book.reviewCount} size="sm" />
              <span className="numeric-ed text-lg leading-none text-ink">{formatPrice(book.price)}</span>
        </div>
      </div>
    </article>
  )
}
