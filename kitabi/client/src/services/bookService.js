import api from './authService'

export async function listBooks(params = {}) {
  const { data } = await api.get('/books', { params })
  return {
    books: data?.books || [],
    pagination: data?.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 },
  }
}

export async function getBook(id) {
  const { data } = await api.get(`/books/${id}`)
  return data?.book
}

export async function createBook(payload) {
  const { data } = await api.post('/books', payload)
  return data?.book
}

export async function updateBook(id, payload) {
  const { data } = await api.put(`/books/${id}`, payload)
  return data?.book
}

export async function deleteBook(id) {
  await api.delete(`/books/${id}`)
}
