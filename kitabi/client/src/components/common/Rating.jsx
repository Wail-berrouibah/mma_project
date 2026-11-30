import { Star } from 'lucide-react'
import { cn } from '../../lib/utils'

const STARS = [1, 2, 3, 4, 5]

export default function Rating({ value = 0, count, size = 'md', showValue = false, className }) {
  const numeric = Number(value) || 0
  const rounded = Math.round(numeric)
  const starSize = size === 'sm' ? 11 : 14

  return (
    <span
      className={cn('inline-flex items-center gap-2', className)}
      aria-label={`${numeric.toFixed(1)} out of 5 stars${typeof count === 'number' ? `, ${count} reviews` : ''}`}
    >
      <span className="flex items-center gap-0.5">
        {STARS.map((star) => (
          <Star
            key={star}
            size={starSize}
            strokeWidth={1.5}
            className={star <= rounded ? 'fill-gold text-gold' : 'fill-transparent text-ink-18'}
            aria-hidden="true"
          />
        ))}
      </span>
      {showValue && (
        <span className="numeric-ed text-[0.66rem] font-medium text-ink-80">
          {numeric.toFixed(1)}
        </span>
      )}
      {typeof count === 'number' && (
        <span className={cn('text-[0.66rem] text-ink-55', count > 0 && 'numeric-ed')}>
          {count > 0 ? `(${count})` : 'New'}
        </span>
      )}
    </span>
  )
}
