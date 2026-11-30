import { mockBooks, mockCategories, mockReviews } from './mockData'

export function delay(ms = 320) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function filterAndSort(books, params = {}) {
  const q = String(params.q || '').trim().toLowerCase()
  const category = String(params.category || '').trim()
  const condition = String(params.condition || '').trim()
  const format = String(params.format || '').trim()

  const filtered = books.filter((book) => {
    if (category) {
      const slug = book.category?.slug
      const id = String(book.category?.id ?? '')
      if (category !== slug && category !== id) return false
    }
    if (condition && book.condition !== condition) return false
    if (format && book.format !== format) return false
    if (q) {
      const haystack = `${book.title || ''} ${book.author || ''} ${book.isbn || ''}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })

  const sort = params.sort || 'newest'
  const sorted = [...filtered]

  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => Number(a.price) - Number(b.price))
      break
    case 'price-desc':
      sorted.sort((a, b) => Number(b.price) - Number(a.price))
      break
    case 'rating':
      sorted.sort((a, b) => Number(b.ratingAverage || 0) - Number(a.ratingAverage || 0))
      break
    case 'title':
      sorted.sort((a, b) => String(a.title).localeCompare(String(b.title)))
      break
    case 'oldest':
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      break
    default:
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }

  return sorted
}

export function paginate(items, page = 1, limit = 12) {
  const safeLimit = Math.max(1, Number(limit) || 12)
  const safePage = Math.max(1, Number(page) || 1)
  const totalPages = Math.ceil(items.length / safeLimit) || 0
  const current = Math.min(safePage, Math.max(totalPages, 1))
  const start = (current - 1) * safeLimit
  return {
    items: items.slice(start, start + safeLimit),
    pagination: {
      page: current,
      limit: safeLimit,
      total: items.length,
      totalPages,
    },
  }
}

export async function getMockBooks(params = {}) {
  await delay()
  return filterAndSort(mockBooks, params)
}

export async function getMockBook(id) {
  await delay()
  return mockBooks.find((book) => String(book.id) === String(id)) || null
}

export async function getMockCategories() {
  await delay()
  return mockCategories.map((item) => ({
    ...item,
    bookCount: mockBooks.filter((book) => book.category?.slug === item.slug).length,
  }))
}

export async function getMockReviews(bookId) {
  await delay()
  return mockReviews[bookId] || []
}

export { mockBooks, mockCategories, mockReviews }
