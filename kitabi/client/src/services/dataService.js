import { getBook, listBooks } from './bookService'
import { listCategories } from './categoryService'
import { listBookReviews } from './reviewService'
import {
  filterAndSort,
  getMockBook,
  getMockBooks,
  getMockCategories,
  getMockReviews,
  mockBooks,
  paginate,
} from './mock/mockApi'

const CONDITIONS = ['new', 'used', 'used']
const FORMATS = ['physical', 'physical', 'physical', 'digital']
const SELLERS = [
  { name: 'The Reading Room', type: 'Bookstore', location: 'Florence, IT' },
  { name: 'Fjord & Folio', type: 'Bookstore', location: 'Oslo, NO' },
  { name: 'Atlas Books', type: 'Publisher', location: 'London, UK' },
  { name: 'Morrow House', type: 'Publisher', location: 'London, UK' },
  { name: 'North Light Editions', type: 'Publisher', location: 'Bergen, NO' },
  { name: 'A Quiet Shelf', type: 'Reader', location: 'Lisbon, PT' },
  { name: 'Second Story', type: 'Reader', location: 'Dublin, IE' },
]

const API_TIMEOUT = 3000

function withTimeout(promise, ms = API_TIMEOUT) {
  let timer
  promise.catch(() => {})
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('The library is taking too long to respond.')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

function hashString(value) {
  const text = String(value ?? '')
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash)
}

export function enrichBook(book) {
  if (!book) return book
  if (book.price !== undefined && book.price !== null) return book

  const hash = hashString(`${book.id}-${book.title}`)
  const condition = CONDITIONS[hash % CONDITIONS.length]
  const format = FORMATS[(hash >> 3) % FORMATS.length]
  const seller = SELLERS[(hash >> 5) % SELLERS.length]

  return {
    ...book,
    price: Number((8 + (hash % 2200) / 100).toFixed(2)),
    condition,
    format,
    seller,
    exchangeable: condition === 'used',
    pages: 120 + (hash % 320),
    publisher: seller.name,
    language: 'English',
    year: 2016 + (hash % 11),
  }
}

export async function fetchBooks(params = {}) {
  const page = Math.max(1, Number.parseInt(params.page, 10) || 1)
  const limit = Math.min(48, Math.max(1, Number.parseInt(params.limit, 10) || 12))

  let all = []
  let source = 'api'

  try {
    const data = await withTimeout(
      listBooks({
        q: params.q || undefined,
        category: params.category || undefined,
        page: 1,
        limit: 100,
      }),
    )
    all = (data.books || []).map(enrichBook)
    if (all.length === 0) throw new Error('No catalog data available.')
  } catch {
    source = 'mock'
    all = mockBooks
  }

  const filtered = filterAndSort(all, params)
  const { items, pagination } = paginate(filtered, page, limit)

  return { books: items, pagination, source }
}

export async function fetchBook(id) {
  try {
    const book = await withTimeout(getBook(id))
    if (book) return enrichBook(book)
  } catch {
    /* fall back to the local catalog */
  }

  const fallback = await getMockBook(id)
  if (!fallback) {
    throw new Error('We could not find that book.')
  }
  return fallback
}

export async function fetchCategories() {
  try {
    const categories = await withTimeout(listCategories())
    if (categories.length > 0) return categories
  } catch {
    /* fall back to the local catalog */
  }
  return getMockCategories()
}

export async function fetchBookReviews(bookId) {
  try {
    const reviews = await withTimeout(listBookReviews(bookId))
    return Array.isArray(reviews) ? reviews : []
  } catch {
    return getMockReviews(bookId)
  }
}

export async function fetchMockBooks(params = {}) {
  const all = await getMockBooks(params)
  return filterAndSort(all, params)
}
