import { Link } from 'react-router-dom'
import StarRating from '../ui/StarRating'

function coverInitial(title) {
  return (title || '?').trim().charAt(0).toUpperCase()
}

export default function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="book-card__cover">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" />
        ) : (
          <span>{coverInitial(book.title)}</span>
        )}
      </div>
      <div className="book-card__body">
        {book.category && <span className="badge">{book.category.name}</span>}
        <h3 className="book-card__title">{book.title}</h3>
        <p className="book-card__author">{book.author || 'Unknown author'}</p>
        <div className="book-card__meta">
          <StarRating value={book.ratingAverage || 0} size="sm" />
          <span className="book-card__count">
            {book.reviewCount
              ? `${book.reviewCount} review${book.reviewCount === 1 ? '' : 's'}`
              : 'No reviews'}
          </span>
        </div>
      </div>
    </Link>
  )
}
