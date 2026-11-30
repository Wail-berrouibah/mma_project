import StarRating from '../ui/StarRating'

export default function ReviewList({ reviews, currentUserId, isAdmin, onEdit, onDelete }) {
  if (reviews.length === 0) {
    return <p className="review-empty">No reviews yet. Be the first to share your thoughts.</p>
  }

  return (
    <div className="review-list">
      {reviews.map((review) => {
        const canManage = isAdmin || review.user.id === currentUserId

        return (
          <article key={review.id} className="review">
            <div className="review__head">
              <div>
                <p className="review__author">{review.user.name}</p>
                <span className="review__date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              <StarRating value={review.rating} size="sm" />
            </div>

            {review.comment && <p className="review__body">{review.comment}</p>}

            {canManage && (
              <div className="review__actions">
                <button type="button" className="icon-btn" onClick={() => onEdit(review)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => onDelete(review)}
                >
                  Delete
                </button>
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}
