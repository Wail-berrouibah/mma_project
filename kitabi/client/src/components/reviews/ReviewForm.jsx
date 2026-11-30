import { useState } from 'react'
import StarRating from '../ui/StarRating'
import { createReview, updateReview } from '../../services/reviewService'
import { extractError } from '../../services/authService'

export default function ReviewForm({ bookId, initial, onSubmitted, onCancel }) {
  const [rating, setRating] = useState(initial?.rating || 0)
  const [comment, setComment] = useState(initial?.comment || '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!rating) {
      setError('Choose a rating between 1 and 5.')
      return
    }

    setSubmitting(true)
    try {
      const payload = { rating, comment: comment.trim() }
      const saved = initial
        ? await updateReview(initial.id, payload)
        : await createReview(bookId, payload)
      onSubmitted?.(saved)
    } catch (err) {
      setError(extractError(err, 'Unable to save your review.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <div className="form__error">{error}</div>}

      <div className="field">
        <span className="field__label">Your rating</span>
        <StarRating value={rating} onChange={setRating} label="Your rating" />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="review-comment">
          Comment (optional)
        </label>
        <div className="field__control field__control--block">
          <textarea
            id="review-comment"
            name="comment"
            rows={3}
            placeholder="What stayed with you?"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
      </div>

      <div className="modal__actions">
        {onCancel && (
          <button type="button" className="ghost-btn" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--inline" disabled={submitting}>
          {submitting ? 'Saving' : initial ? 'Update review' : 'Post review'}
        </button>
      </div>
    </form>
  )
}
