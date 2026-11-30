import SectionHeading from '../common/SectionHeading'
import BookGrid from '../books/BookGrid'
import { cn } from '../../lib/utils'

export default function DiscoverySection({
  eyebrow,
  title,
  description,
  books = [],
  action,
  className,
  columns = 4,
}) {
  if (!books.length) return null

  return (
    <section className={cn('container-editorial py-16 lg:py-20', className)}>
      <SectionHeading eyebrow={eyebrow} title={title} description={description} action={action} />
      <BookGrid books={books} columns={columns} className="mt-10" />
    </section>
  )
}
