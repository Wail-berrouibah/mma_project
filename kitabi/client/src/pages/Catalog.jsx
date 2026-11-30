import { useEffect, useState } from 'react'
import SiteHeader from '../components/layout/SiteHeader'
import BookCard from '../components/catalog/BookCard'
import CategoryFilter from '../components/catalog/CategoryFilter'
import { listBooks } from '../services/bookService'
import { listCategories } from '../services/categoryService'
import { extractError } from '../services/authService'

const PAGE_SIZE = 12

export default function Catalog() {
  const [categories, setCategories] = useState([])
  const [books, setBooks] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 0, total: 0 })
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim())
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    const params = { page, limit: PAGE_SIZE }
    if (query) params.q = query
    if (category) params.category = category

    listBooks(params)
      .then((data) => {
        if (!active) return
        setBooks(data.books)
        setPagination(data.pagination)
      })
      .catch((err) => {
        if (active) setError(extractError(err, 'Unable to load the catalog.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [query, category, page])

  const handleCategory = (value) => {
    setCategory(value)
    setPage(1)
  }

  return (
    <>
      <SiteHeader />
      <main className="catalog">
        <header className="catalog__hero">
          <p className="eyebrow">The Catalog</p>
          <h1 className="dash__title">Browse the shelves</h1>
          <p className="sub">A shared catalogue of titles, gathered in one quiet place.</p>

          <div className="search">
            <input
              type="search"
              placeholder="Search by title, author, or ISBN"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search books"
            />
          </div>

          <CategoryFilter categories={categories} value={category} onChange={handleCategory} />
        </header>

        {error && <div className="form__error">{error}</div>}

        {loading ? (
          <div className="catalog__status">Loading</div>
        ) : books.length === 0 ? (
          <div className="dash__empty">
            <p>No books match your search yet.</p>
          </div>
        ) : (
          <div className="book-grid">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="pager">
            <button
              type="button"
              className="ghost-btn"
              disabled={page <= 1}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              className="ghost-btn"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </>
  )
}
