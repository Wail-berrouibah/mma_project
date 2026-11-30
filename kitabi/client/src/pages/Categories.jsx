import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Loader from '../components/common/Loader'
import ErrorState from '../components/common/ErrorState'
import { fetchCategories } from '../services/dataService'
import { cn } from '../lib/utils'

const BLURBS = {
  fiction: 'Novels and stories that linger long after the last page.',
  'non-fiction': 'Ideas, essays, and true accounts for the curious mind.',
  poetry: 'Collections measured in breath, image, and quiet attention.',
  history: 'The past, told with care and a novelist\u2019s eye.',
  science: 'The natural world, explained and wondered at.',
  children: 'Stories to be read aloud, and remembered for years.',
  biography: 'Lives examined through letters, memory, and detail.',
  'art-design': 'Books on making, seeing, and the shape of things.',
}

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setCategories(await fetchCategories())
    } catch (err) {
      setError(err?.message || 'Unable to load the collections.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <section className="border-b border-ink-18 bg-cream-soft">
        <div className="container-editorial py-14 lg:py-20">
          <p className="eyebrow-ed">The collections</p>
          <h1 className="display-ed mt-4 max-w-3xl text-[clamp(2.8rem,6vw,4.8rem)]">
            Eight rooms,
            <span className="block italic text-gold">one library.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-ink-80">
            Every shelf is a way of reading. Choose a room and let the catalog open around you.
          </p>
        </div>
      </section>

      <div className="container-editorial py-12 lg:py-16">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <Loader label="Opening the collections" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Link
                key={category.id || category.slug}
                to={`/books?category=${category.slug}`}
                className={cn(
                  'group relative flex min-h-[230px] flex-col justify-between border p-7 transition-colors duration-300 ease-editorial',
                  index % 4 === 0
                    ? 'border-ink bg-ink text-cream hover:border-gold'
                    : 'border-ink-18 bg-cream-soft text-ink hover:border-ink hover:bg-ink hover:text-cream',
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="numeric-ed text-sm text-gold">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <ArrowUpRight
                    size={17}
                    strokeWidth={1.5}
                    className={cn(
                      'transition-colors',
                      index % 4 === 0
                        ? 'text-cream/40 group-hover:text-gold'
                        : 'text-ink-28 group-hover:text-gold',
                    )}
                  />
                </div>

                <div>
                  <h2 className="font-display text-[2rem] leading-[1.02]">{category.name}</h2>
                  <p
                    className={cn(
                      'mt-3 max-w-xs text-[0.9rem] font-normal leading-relaxed',
                      index % 4 === 0 ? 'text-cream/60' : 'text-ink-55 group-hover:text-cream/55',
                    )}
                  >
                    {category.blurb || BLURBS[category.slug] || 'A room for every kind of reader.'}
                  </p>
                  <p
                    className={cn(
                      'mt-5 flex items-center gap-2 text-[0.66rem] uppercase tracking-label',
                      index % 4 === 0 ? 'text-cream/45' : 'text-ink-55 group-hover:text-cream/45',
                    )}
                  >
                    {typeof category.bookCount === 'number' ? (
                      <>
                        <span className="numeric-ed">{category.bookCount}</span> title
                        {category.bookCount === 1 ? '' : 's'}
                      </>
                    ) : (
                      'Explore the shelf'
                    )}
                    <ArrowRight size={12} strokeWidth={1.6} />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
