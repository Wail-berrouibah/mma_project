import BookCard from './BookCard'
import { cn } from '../../lib/utils'

export default function BookGrid({ books, className, columns = 4 }) {
  if (!books || books.length === 0) return null

  const columnClasses =
    columns === 3
      ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'

  return (
    <div className={cn('grid gap-x-5 gap-y-10 sm:gap-x-6', columnClasses, className)}>
      {books.map((book, index) => (
        <BookCard
          key={book.id}
          book={book}
          className="animate-fade-up"
          style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
        />
      ))}
    </div>
  )
}
