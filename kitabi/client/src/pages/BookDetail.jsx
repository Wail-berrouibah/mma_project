import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SiteHeader from '../components/layout/SiteHeader'
import StarRating from '../components/ui/StarRating'
import ReviewList from '../components/reviews/ReviewList'
import ReviewForm from '../components/reviews/ReviewForm'
import { getBook } from '../services/bookService'
import { deleteReview, listBookReviews } from '../services/reviewService'
import { extractError } from '../services/authService'
import { useAuth } from '../context/AuthContext'

function coverInitial(title) {
  return (title || '?').trim().charAt(0).toUpperCase()
}

export default function BookDetail() {
  const { id } = useParams()
  const { user, isAuthenticated, isAdmin } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [bookData, reviewData] = await Promise.all([getBook(id), listBookReviews(id)])
      setBook(bookData)
      setReviews(reviewData)
    } catch (err) {
      setError(extractError(err, 'Unable to load this book.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const ownReview = user ? reviews.find((review) => review.user.id === user.id) : null

  const handleSubmitted = async () => {
    setEditing(null)
    setShowForm(false)
    await load()
  }

  const handleDelete = async (review) => {
    if (!window.confirm('Delete this review?')) return
    try {
      await deleteReview(review.id)
      await load()
    } catch (err) {
      setError(extractError(err, 'Unable to delete the review.'))
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="detail">
        {loading ? (
          <div className="catalog__status">Loading</div>
        ) : error ? (
          <div className="form__error">{error}</div>
        ) : book ? (
          <>
            <p className="eyebrow">
              <Link to="/" className="crumb">
                Catalog
              </Link>{' '}
              / {book.category?.name || 'Book'}
            </p>

            <div className="detail__grid">
              <div className="detail__cover">
                {book.coverUrl ? (
                  <img src={book.coverUrl} alt={`Cover of ${book.title}`} />
                ) : (
                  <span>{coverInitial(book.title)}</span>
                )}
              </div>

              <div>
                <h1 className="detail__title">{book.title}</h1>
                <p className="detail__author">{book.author || 'Unknown author'}</p>

                <div className="detail__meta">
                  <StarRating value={book.ratingAverage || 0} />
                  <span className="detail__rating-text">
                    {book.ratingAverage ? `${book.ratingAverage} / 5` : 'No ratings yet'}
                    {book.reviewCount
                      ? ` · ${book.reviewCount} review${book.reviewCount === 1 ? '' : 's'}`
                      : ''}
                  </span>
                  {book.category && <span className="badge">{book.category.name}</span>}
                </div>

                {book.isbn && <p className="detail__isbn">ISBN {book.isbn}</p>}

                <p className="detail__desc">
                  {book.description ||
                    'No description has been added for this title yet.'}
                </p>
              </div>
            </div>

            <section className="reviews">
              <div className="reviews__head">
                <div>
                  <p className="eyebrow">Reviews</p>
                  <h2 className="detail__section-title">What readers say</h2>
                </div>
                {isAuthenticated && !ownReview && !showForm && (
                  <button
                    type="button"
                    className="btn btn--inline"
                    onClick={() => {
                      setEditing(null)
                      setShowForm(true)
                    }}
                  >
                    Write a review
                  </button>
                )}
              </div>

              {isAuthenticated && (showForm || editing) && (
                <div className="review-form">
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
                <p className="review-empty">
                  <Link to="/login" className="crumb">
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
            </section>
          </>
        ) : null}
      </main>
    </>
  )
}
