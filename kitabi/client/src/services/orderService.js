import api from './authService'

export async function listOrders() {
  const { data } = await api.get('/orders')
  return data?.orders || []
}

export async function listSellerOrders() {
  const { data } = await api.get('/orders/sales')
  return data?.orders || []
}

export async function getOrder(id) {
  const { data } = await api.get(`/orders/${id}`)
  return data?.order
}

export async function createOrder({ items, shipping }) {
  const { data } = await api.post('/orders', { items, shipping })
  return data?.order
}
