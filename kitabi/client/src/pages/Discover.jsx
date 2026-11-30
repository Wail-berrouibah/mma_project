import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, SlidersHorizontal, X } from 'lucide-react'
import SearchBar from '../components/common/SearchBar'
import BookGrid from '../components/books/BookGrid'
import Loader from '../components/common/Loader'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import { Button } from '../components/common/Button'
import { fetchBooks, fetchCategories } from '../services/dataService'
import { cn, slugToLabel } from '../lib/utils'

const SORTS = [
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'title', label: 'Title A\u2013Z' },
]

const CONDITIONS = [
  { value: '', label: 'Any condition' },
  { value: 'new', label: 'New' },
  { value: 'used', label: 'Used' },
]

const FORMATS = [
  { value: '', label: 'Any format' },
  { value: 'physical', label: 'Print' },
  { value: 'digital', label: 'Digital' },
]

function FilterGroup({ title, options, value, onChange }) {
  return (
    <div>
      <p className="text-[0.66rem] uppercase tracking-label text-ink-55">{title}</p>
      <div className="mt-3 space-y-1">
        {options.map((option) => {
          const active = value === option.value
          return (
            <button
              key={option.value || 'any'}
              type="button"
              onClick={() => onChange(option.value)}
              className={cn(
                'flex w-full items-center justify-between rounded-xs px-2 py-1.5 text-left text-[0.78rem] font-normal transition-colors',
                active ? 'text-ink' : 'text-ink-55 hover:text-ink',
              )}
            >
              <span>{option.label}</span>
              {active && <Check size={13} strokeWidth={1.8} className="text-gold" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const condition = searchParams.get('condition') || ''
  const format = searchParams.get('format') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = Math.max(1, Number.parseInt(searchParams.get('page'), 10) || 1)

  const [term, setTerm] = useState(q)
  const [categories, setCategories] = useState([])
  const [data, setData] = useState({
    books: [],
    pagination: { page: 1, limit: 12, total: 0, totalPages: 0 },
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    setTerm(q)
  }, [q])

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  const updateParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams)
      if (value) next.set(key, value)
      else next.delete(key)
      if (key !== 'page') next.delete('page')
      setSearchParams(next)
    },
    [searchParams, setSearchParams],
  )

  const submitSearch = (value) => updateParam('q', String(value || '').trim())

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await fetchBooks({
        q,
        category,
        condition,
        format,
        sort,
        page,
        limit: 12,
      })
      setData(result)
    } catch (err) {
      setError(err?.message || 'Unable to load the shelves.')
    } finally {
      setLoading(false)
    }
  }, [q, category, condition, format, sort, page])

  useEffect(() => {
    load()
  }, [load])

  const activeCount = [category, condition, format].filter(Boolean).length
  const categoryName =
    categories.find((item) => item.slug === category)?.name ||
    (category ? slugToLabel(category) : 'All books')

  const clearAll = () => {
    setTerm('')
    setSearchParams(new URLSearchParams())
    setShowFilters(false)
  }

  const goToPage = (nextPage) => {
    updateParam('page', String(nextPage))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pillClass = (active) =>
    cn(
      'rounded-xs border px-3 py-1.5 text-[0.66rem] font-medium uppercase tracking-label transition-colors duration-300',
      active
        ? 'border-ink bg-ink text-cream'
        : 'border-ink-18 text-ink-55 hover:border-ink hover:text-ink',
    )

  return (
    <div>
      <section className="border-b border-ink-18 bg-cream-soft">
        <div className="container-editorial py-12 lg:py-16">
          <p className="eyebrow-ed">The catalog</p>
          <div className="mt-3 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="display-ed text-[clamp(2.6rem,5vw,4.2rem)]">{categoryName}</h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-55">
                Browse print and digital editions, new and pre-loved, from independent sellers
                and publishers around the world.
              </p>
            </div>
            <div className="w-full max-w-xl">
              <SearchBar value={term} onChange={setTerm} onSubmit={submitSearch} size="lg" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-editorial py-8 lg:py-10">
        <div className="flex flex-col gap-4 border-b border-ink-18 pb-4">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button type="button" onClick={() => updateParam('category', '')} className={pillClass(!category)}>
              All
            </button>
            {categories.map((item) => (
              <button
                key={item.id || item.slug}
                type="button"
                onClick={() => updateParam('category', item.slug)}
                className={cn(pillClass(category === item.slug), 'shrink-0')}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              className="flex items-center gap-2 rounded-xs border border-ink-18 px-3 py-2 text-[0.66rem] font-medium uppercase tracking-label text-ink-55 transition-colors hover:border-ink hover:text-ink lg:hidden"
            >
              <SlidersHorizontal size={14} strokeWidth={1.5} />
              Filters
              {activeCount > 0 && (
                <span className="numeric-ed grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.56rem] leading-none text-ink">
                  {activeCount}
                </span>
              )}
            </button>

            <div className="ml-auto flex items-center gap-3">
              <label htmlFor="sort" className="hidden text-[0.66rem] uppercase tracking-label text-ink-55 sm:block">
                Sort
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(event) => updateParam('sort', event.target.value)}
                className="rounded-xs border border-ink-18 bg-cream-soft px-3 py-2 text-[0.68rem] font-normal text-ink outline-none transition-colors focus:border-ink"
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-9 lg:flex-row">
          <aside
            className={cn(
              'w-full shrink-0 border border-ink-18 bg-cream-soft p-5 lg:block lg:w-52 lg:border-0 lg:bg-transparent lg:p-0',
              showFilters ? 'block' : 'hidden',
            )}
          >
            <div className="flex items-center justify-between lg:hidden">
              <p className="font-display text-xl">Refine</p>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                aria-label="Close filters"
                className="grid h-8 w-8 place-items-center text-ink-55"
              >
                <X size={17} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-4 space-y-7 lg:mt-0">
              <FilterGroup
                title="Condition"
                options={CONDITIONS}
                value={condition}
                onChange={(value) => updateParam('condition', value)}
              />
              <FilterGroup
                title="Format"
                options={FORMATS}
                value={format}
                onChange={(value) => updateParam('format', value)}
              />
              {activeCount > 0 && (
                <Button variant="outline" size="sm" className="w-full" onClick={clearAll}>
                  Clear filters
                </Button>
              )}
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {error ? (
              <ErrorState message={error} onRetry={load} />
            ) : loading ? (
              <Loader label="Gathering the shelves" />
            ) : data.books.length === 0 ? (
              <EmptyState
                eyebrow="No matches"
                title="Nothing on this shelf yet"
                description="Try a different search, or clear the filters to see the full catalog."
                action={
                  <Button variant="outline" size="sm" onClick={clearAll}>
                    Clear search &amp; filters
                  </Button>
                }
              />
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between text-[0.66rem] uppercase tracking-label text-ink-55">
                  <span>
                    <span className="numeric-ed">{data.pagination.total}</span> title
                    {data.pagination.total === 1 ? '' : 's'}
                  </span>
                  <span>
                    Page <span className="numeric-ed">{data.pagination.page}</span> of{' '}
                    <span className="numeric-ed">{data.pagination.totalPages || 1}</span>
                  </span>
                </div>

                <BookGrid books={data.books} columns={3} />

                {data.pagination.totalPages > 1 && (
                  <div className="mt-12 flex items-center justify-between border-t border-ink-18 pt-6">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={data.pagination.page <= 1}
                      onClick={() => goToPage(data.pagination.page - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-[0.66rem] uppercase tracking-label text-ink-55">
                      <span className="numeric-ed">{data.pagination.page}</span> /{' '}
                      <span className="numeric-ed">{data.pagination.totalPages}</span>
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={data.pagination.page >= data.pagination.totalPages}
                      onClick={() => goToPage(data.pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
