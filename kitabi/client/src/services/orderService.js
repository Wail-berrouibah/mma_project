const STORAGE_KEY = 'kitabi_orders'

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* storage unavailable */
  }
}

export function listOrders() {
  return read()
}

export function listOrdersForEmail(email) {
  if (!email) return read()
  const target = String(email).toLowerCase()
  return read().filter((order) => String(order.email || '').toLowerCase() === target)
}

export function getOrder(id) {
  return read().find((order) => String(order.id) === String(id)) || null
}

export function createOrder({ items, subtotal, shipping, total, customer }) {
  const order = {
    id: `KB-${String(Date.now()).slice(-6)}`,
    status: 'confirmed',
    createdAt: new Date().toISOString(),
    items,
    subtotal,
    shipping,
    total,
    customer,
    email: customer?.email || '',
    name: customer?.name || '',
  }
  write([order, ...read()])
  return order
}
