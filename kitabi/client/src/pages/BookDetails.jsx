import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronRight,
  Minus,
  Plus,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react'
import Cover from '../components/books/Cover'
import BookGrid from '../components/books/BookGrid'
import Badge from '../components/common/Badge'
import Rating from '../components/common/Rating'
import Loader from '../components/common/Loader'
import ErrorState from '../components/common/ErrorState'
import { Button } from '../components/common/Button'
import ReviewList from '../components/reviews/ReviewList'
import ReviewForm from '../components/reviews/ReviewForm'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { fetchBook, fetchBookReviews, fetchBooks } from '../services/dataService'
import { deleteReview } from '../services/reviewService'
import { cn, conditionLabel, formatPrice } from '../lib/utils'

const TRUST = [
  { icon: Truck, title: 'Ships in 2\u20134 days', text: 'Tracked delivery from the seller' },
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Your details stay protected' },
  { icon: Repeat, title: 'Easy returns', text: '14 days to change your mind' },
]

export default function BookDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const { addItem } = useCart()

  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const bookData = await fetchBook(id)
      setBook(bookData)

      const [reviewData, relatedData] = await Promise.all([
        fetchBookReviews(id),
        bookData?.category?.slug
          ? fetchBooks({ category: bookData.category.slug, limit: 8 })
          : Promise.resolve({ books: [] }),
      ])

      setReviews(reviewData)
      setRelated(
        (relatedData.books || [])
          .filter((item) => String(item.id) !== String(id))
          .slice(0, 4),
      )
    } catch (err) {
      setError(err?.message || 'Unable to load this book.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    setQuantity(1)
    setShowForm(false)
    setEditing(null)
  }, [id])

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1600)
    return () => window.clearTimeout(timer)
  }, [added])

  const ownReview = user ? reviews.find((review) => review.user?.id === user.id) : null

  const handleAdd = () => {
    if (!book || !(Number(book.price) > 0)) return
    addItem(book, quantity)
    setAdded(true)
  }

  const handleBuyNow = () => {
    if (!book || !(Number(book.price) > 0)) return
    addItem(book, quantity)
    navigate('/checkout')
  }

  const handleSubmitted = async () => {
    setEditing(null)
    setShowForm(false)
    await load()
  }

  const handleDelete = async (review) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await deleteReview(review.id)
    } catch {
      /* reviews may be local-only in the demo catalog */
    }
    setReviews((current) => current.filter((item) => item.id !== review.id))
  }

  if (loading) {
    return <Loader label="Opening the book" className="py-32" />
  }

  if (error || !book) {
    return (
      <div className="container-editorial py-24">
        <ErrorState
          title="This book slipped away"
          message={error || 'We could not find that title.'}
          onRetry={load}
        />
        <div className="mt-8 text-center">
          <Link to="/books" className="link-ed">
            <ArrowLeft size={13} strokeWidth={1.6} /> Back to the shelves
          </Link>
        </div>
      </div>
    )
  }

  const available =
    Number(book.price) > 0 &&
    (book.stock === undefined || book.stock === null || Number(book.stock) > 0)

  const details = [
    { label: 'ISBN', value: book.isbn || '\u2014', numeric: true },
    { label: 'Pages', value: book.pages ? String(book.pages) : '\u2014', numeric: true },
    { label: 'Publisher', value: book.publisher || '\u2014' },
    { label: 'Language', value: book.language || 'English' },
    { label: 'Published', value: book.year ? String(book.year) : '\u2014', numeric: true },
    { label: 'Format', value: book.format === 'digital' ? 'Digital' : 'Paperback' },
  ]

  return (
    <div>
      <div className="border-b border-ink-18 bg-cream-soft">
        <div className="container-editorial py-5">
          <nav className="flex flex-wrap items-center gap-2 text-[0.66rem] uppercase tracking-label text-ink-55">
            <Link to="/books" className="transition-colors hover:text-ink">
              Books
            </Link>
            <ChevronRight size={12} strokeWidth={1.6} className="text-ink-28" />
            {book.category && (
              <>
                <Link
                  to={`/books?category=${book.category.slug}`}
                  className="transition-colors hover:text-ink"
                >
                  {book.category.name}
                </Link>
                <ChevronRight size={12} strokeWidth={1.6} className="text-ink-28" />
              </>
            )}
            <span className="truncate text-ink-80">{book.title}</span>
          </nav>
        </div>
      </div>

      <div className="container-editorial py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-16">
          <div>
            <div className="border border-ink-18 bg-cream-soft p-4 sm:p-5">
              <Cover book={book} />
            </div>

            <div className="mt-6 divide-y divide-ink-08 border-y border-ink-18">
              {TRUST.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3 py-3.5">
                    <Icon size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-gold" />
                    <div>
                      <p className="text-[0.66rem] font-medium uppercase tracking-label text-ink">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[0.72rem] font-normal text-ink-55">{item.text}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {book.category && <Badge tone="outline">{book.category.name}</Badge>}
              <Badge tone={book.condition === 'used' ? 'used' : 'new'}>
                {conditionLabel(book.condition)}
              </Badge>
              <Badge tone={book.format === 'digital' ? 'digital' : 'gold'}>
                {book.format === 'digital' ? 'Digital edition' : 'Print edition'}
              </Badge>
            </div>

            <h1 className="mt-5 font-display text-[clamp(2.4rem,4.6vw,3.8rem)] leading-[1.02]">
              {book.title}
            </h1>
            <p className="mt-3 text-[0.68rem] uppercase tracking-[0.2em] text-ink-55">
              {book.author || 'Unknown author'}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Rating value={book.ratingAverage} showValue size="md" />
              <span className="text-[0.66rem] uppercase tracking-label text-ink-55">
                {book.reviewCount
                  ? `${book.reviewCount} reader review${book.reviewCount === 1 ? '' : 's'}`
                  : 'No reviews yet'}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-end gap-x-5 gap-y-2 border-y border-ink-18 py-5">
                <span className="numeric-ed text-4xl leading-none">{formatPrice(book.price)}</span>
              <span className="pb-1 text-[0.66rem] uppercase tracking-label text-ink-55">
                {book.format === 'digital'
                  ? 'Instant download after checkout'
                  : 'Free delivery over $35'}
              </span>
            </div>

            <p className="mt-6 max-w-2xl text-sm font-normal leading-relaxed text-ink-80">
              {book.description || 'No description has been added for this title yet.'}
            </p>

            <div className="mt-7 flex flex-col gap-4 border border-ink-18 bg-cream-soft p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xs border border-gold-30 bg-cream font-display text-lg text-ink">
                  {(book.seller?.name || 'K').charAt(0)}
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-[0.66rem] font-medium uppercase tracking-label text-ink">
                    {book.seller?.name || 'Kitabi'}
                    <BadgeCheck size={13} strokeWidth={1.6} className="text-gold" />
                  </p>
                  <p className="mt-0.5 text-[0.7rem] font-normal text-ink-55">
                    {[book.seller?.type, book.seller?.location].filter(Boolean).join(' \u00b7 ') ||
                      'Independent seller'}
                  </p>
                </div>
              </div>
              <Link to="/contact" className="link-ed text-[0.66rem]">
                Ask a question
              </Link>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex h-11 w-fit items-center rounded-xs border border-ink-18 bg-cream-soft">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-11 w-10 place-items-center text-ink-55 transition-colors hover:text-ink"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} strokeWidth={1.6} />
                </button>
                <span className="w-8 text-center text-sm">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) =>
                      Math.min(book.stock ? Number(book.stock) : 99, value + 1),
                    )
                  }
                  className="grid h-11 w-10 place-items-center text-ink-55 transition-colors hover:text-ink"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} strokeWidth={1.6} />
                </button>
              </div>

              <Button className="flex-1" onClick={handleAdd} disabled={!available}>
                {added ? <Check size={15} strokeWidth={1.8} /> : <ShoppingBag size={15} strokeWidth={1.6} />}
                {available ? (added ? 'Added to bag' : 'Add to bag') : 'Unavailable'}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleBuyNow}
                disabled={!available}
              >
                Buy now
              </Button>
            </div>

            {!available && (
              <p className="mt-3 text-[0.75rem] font-normal text-rust">
                No copies are available right now. Check back after the seller restocks.
              </p>
            )}

            {book.exchangeable && book.format !== 'digital' && (
              <div className="mt-4 flex items-start gap-3 border border-gold-30 bg-gold/10 p-4">
                <Repeat size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-rust" />
                <p className="text-[0.76rem] font-normal leading-relaxed text-ink-80">
                  This copy is available for exchange.{' '}
                  <Link to="/exchange" className="text-rust underline decoration-gold/60 underline-offset-4 hover:text-ink">
                    Offer a book in return
                  </Link>
                  .
                </p>
              </div>
            )}

            <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-ink-18 pt-6 sm:grid-cols-3">
              {details.map((item) => (
                <div key={item.label}>
                  <p className="text-[0.66rem] uppercase tracking-label text-ink-55">{item.label}</p>
                  <p className={cn('mt-1.5 text-[0.9rem] font-normal text-ink-80', item.numeric && 'numeric-ed')}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section id="reviews" className="mt-16 border-t border-ink-18 pt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-ed">Reviews</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-tight">
                What readers say
              </h2>
            </div>
            {isAuthenticated && !ownReview && !showForm && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setShowForm(true)
                }}
              >
                Write a review
              </Button>
            )}
          </div>

          <div className="mt-6 max-w-3xl">
            {isAuthenticated && (showForm || editing) && (
              <div className="review-form mb-6">
                <ReviewForm
                  bookId={book.id}
                  initial={editing}
                  onSubmitted={handleSubmitted}
                  onCancel={() => {
                    setShowForm(false)
                    setEditing(null)
                  }}
                />
              </div>
            )}

            {!isAuthenticated && (
              <p className="mb-6 text-sm font-normal text-ink-55">
                <Link to="/login" className="text-ink underline decoration-gold/60 underline-offset-4 hover:text-gold">
                  Sign in
                </Link>{' '}
                to leave a review.
              </p>
            )}

            <ReviewList
              reviews={reviews}
              currentUserId={user?.id}
              isAdmin={isAdmin}
              onEdit={(review) => {
                setEditing(review)
                setShowForm(true)
              }}
              onDelete={handleDelete}
            />
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-16 border-t border-ink-18 pt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow-ed">From the same shelf</p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-tight">
                  You may also like
                </h2>
              </div>
              <Link to={`/books?category=${book.category?.slug || ''}`} className="link-ed shrink-0">
                View shelf
              </Link>
            </div>
            <BookGrid books={related} className="mt-8" />
          </section>
        )}
      </div>
    </div>
  )
}
