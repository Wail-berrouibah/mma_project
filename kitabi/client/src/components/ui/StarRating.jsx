const STARS = [1, 2, 3, 4, 5]

export default function StarRating({ value = 0, onChange, size = 'md', label = 'Rating' }) {
  const rounded = Math.round(Number(value) || 0)
  const interactive = typeof onChange === 'function'

  if (!interactive) {
    return (
      <span className={`stars stars--${size}`} aria-label={`${Number(value) || 0} out of 5`}>
        {STARS.map((star) => (
          <span
            key={star}
            className={star <= rounded ? 'stars__filled' : 'stars__empty'}
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </span>
    )
  }

  return (
    <span className={`stars stars--${size} stars--interactive`} role="radiogroup" aria-label={label}>
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className={star <= rounded ? 'stars__filled' : 'stars__empty'}
          onClick={() => onChange(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          aria-pressed={star <= rounded}
        >
          ★
        </button>
      ))}
    </span>
  )
}
