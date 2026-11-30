import { cn, coverPalette } from '../../lib/utils'

export default function Cover({ book, className, compact = false }) {
  if (!book) return null

  if (book.coverUrl) {
    return (
      <div className={cn('aspect-[2/3] w-full overflow-hidden bg-ink-08', className)}>
        <img
          src={book.coverUrl}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
    )
  }

  const palette = coverPalette(book.title)

  return (
    <div
      className={cn(
        'relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden border p-4 sm:p-5',
        compact && 'p-3 sm:p-4',
        className,
      )}
      style={{ backgroundColor: palette.bg, color: palette.fg, borderColor: palette.edge }}
    >
      <span
        className="pointer-events-none absolute inset-2 border"
        style={{ borderColor: palette.edge, opacity: 0.4 }}
      />

      <div
        className="relative flex items-center justify-between text-[0.5rem] uppercase tracking-label"
        style={{ color: palette.accent }}
      >
        <span>Kitabi</span>
        <span className="truncate pl-3 text-right">{book.category?.name || 'Edition'}</span>
      </div>

      <div className="relative">
        <p
          className={cn(
            'font-display leading-[1.02]',
            compact ? 'text-[clamp(1rem,1.8vw,1.35rem)]' : 'text-[clamp(1.15rem,2.1vw,1.85rem)]',
          )}
        >
          {book.title}
        </p>
        <span className="mt-3 block h-px w-8" style={{ backgroundColor: palette.accent }} />
        <p className="mt-3 text-[0.56rem] uppercase tracking-[0.18em] opacity-80">
          {book.author || 'Unknown author'}
        </p>
      </div>

      <div className="relative flex items-center justify-between text-[0.5rem] uppercase tracking-label opacity-70">
        <span>{book.format === 'digital' ? 'Digital' : 'Print'}</span>
        <span>{book.year || 'MMXXVI'}</span>
      </div>
    </div>
  )
}
