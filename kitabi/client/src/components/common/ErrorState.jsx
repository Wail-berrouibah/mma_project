import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from './Button'

export default function ErrorState({
  title = 'Something went astray',
  message = 'Please try again in a moment.',
  onRetry,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border border-rust/20 bg-rust/5 px-6 py-16 text-center',
        className,
      )}
    >
      <AlertCircle size={22} strokeWidth={1.4} className="text-rust" />
      <h2 className="mt-4 font-display text-2xl text-ink">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-ink-55">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-6" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
