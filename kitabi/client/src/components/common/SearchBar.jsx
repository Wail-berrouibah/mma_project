import { Search } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search by title, author, or ISBN',
  className,
  size = 'md',
  autoFocus = false,
  ariaLabel = 'Search books',
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit?.(value)
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn(
        'flex items-center gap-3 border border-ink-18 bg-cream-soft transition-colors duration-300 focus-within:border-ink',
        size === 'lg' ? 'px-5 py-1.5' : 'px-4 py-1',
        className,
      )}
    >
      <Search size={size === 'lg' ? 18 : 16} strokeWidth={1.5} className="shrink-0 text-ink-55" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        className={cn(
          'w-full bg-transparent font-normal text-ink outline-none placeholder:text-ink-28',
          size === 'lg' ? 'py-3 text-sm' : 'py-2.5 text-[0.9rem]',
        )}
      />
      {onSubmit && (
        <button
          type="submit"
          className="shrink-0 text-[0.66rem] font-medium uppercase tracking-label text-ink-55 transition-colors hover:text-ink"
        >
          Search
        </button>
      )}
    </form>
  )
}
