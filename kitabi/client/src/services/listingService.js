import api from './authService'

export async function listListings(params = {}) {
  const { data } = await api.get('/listings', { params })
  return data?.listings || []
}

export async function listMyListings(params = {}) {
  const { data } = await api.get('/listings/mine', { params })
  return data?.listings || []
}

export async function getListing(id) {
  const { data } = await api.get(`/listings/${id}`)
  return data?.listing
}

export async function createListing(payload) {
  const { data } = await api.post('/listings', payload)
  return data?.listing
}

export async function updateListing(id, payload) {
  const { data } = await api.put(`/listings/${id}`, payload)
  return data?.listing
}

export async function deleteListing(id) {
  await api.delete(`/listings/${id}`)
}
