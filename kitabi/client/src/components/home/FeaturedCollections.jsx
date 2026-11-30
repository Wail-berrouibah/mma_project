import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import SectionHeading from '../common/SectionHeading'
import { cn } from '../../lib/utils'

export default function FeaturedCollections({ categories = [] }) {
  if (!categories.length) return null

  return (
    <section className="container-editorial py-16 lg:py-20">
      <SectionHeading
        eyebrow="Curated shelves"
        title="Featured collections"
        description="Eight rooms in the library, each gathered around a different way of reading."
        action={
          <Link to="/categories" className="link-ed">
            All categories
            <ArrowRight size={13} strokeWidth={1.6} />
          </Link>
        }
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.slice(0, 8).map((category, index) => (
          <Link
            key={category.id || category.slug}
            to={`/books?category=${category.slug}`}
            className={cn(
              'group relative flex min-h-[185px] flex-col justify-between border p-6 transition-colors duration-300 ease-editorial',
              index === 0
                ? 'border-ink bg-ink text-cream hover:border-gold'
                : 'border-ink-18 bg-cream-soft text-ink hover:border-ink hover:bg-ink hover:text-cream',
            )}
          >
            <div className="flex items-start justify-between">
              <span className="numeric-ed text-sm text-gold">
                {String(index + 1).padStart(2, '0')}
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                className={cn(
                  'transition-colors',
                  index === 0 ? 'text-cream/40 group-hover:text-gold' : 'text-ink-28 group-hover:text-gold',
                )}
              />
            </div>

            <div>
              <h3 className="font-display text-2xl leading-[1.05]">{category.name}</h3>
              <p
                className={cn(
                  'mt-2 text-[0.66rem] uppercase tracking-label',
                  index === 0 ? 'text-cream/50' : 'text-ink-55 group-hover:text-cream/55',
                )}
              >
                {typeof category.bookCount === 'number' ? (
                  <>
                    <span className="numeric-ed">{category.bookCount}</span> titles
                  </>
                ) : (
                  'Explore'
                )}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
