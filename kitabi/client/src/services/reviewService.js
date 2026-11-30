import api from './authService'

export async function listBookReviews(bookId) {
  const { data } = await api.get(`/books/${bookId}/reviews`)
  return data?.reviews || []
}

export async function createReview(bookId, payload) {
  const { data } = await api.post(`/books/${bookId}/reviews`, payload)
  return data?.review
}

export async function updateReview(id, payload) {
  const { data } = await api.put(`/reviews/${id}`, payload)
  return data?.review
}

export async function deleteReview(id) {
  await api.delete(`/reviews/${id}`)
}
