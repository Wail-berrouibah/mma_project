import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'kitabi_cart'
const MAX_QUANTITY = 99

function readCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && item.id !== undefined && Number(item.price) >= 0)
  } catch {
    return []
  }
}

function toCartItem(book, quantity) {
  return {
    id: book.id,
    listingId: book.listingId || null,
    title: book.title,
    author: book.author || '',
    price: Number(book.price) || 0,
    condition: book.condition || 'new',
    format: book.format || 'physical',
    coverUrl: book.coverUrl || null,
    stock: book.stock === undefined || book.stock === null ? null : Number(book.stock),
    quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)),
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items])

  const addItem = useCallback((book, quantity = 1) => {
    if (!book) return
    setItems((current) => {
      const existing = current.find((item) => String(item.id) === String(book.id))
      if (existing) {
        return current.map((item) =>
          String(item.id) === String(book.id)
            ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + quantity) }
            : item,
        )
      }
      return [...current, toCartItem(book, quantity)]
    })
  }, [])

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => String(item.id) !== String(id)))
  }, [])

  const setQuantity = useCallback((id, quantity) => {
    setItems((current) =>
      current
        .map((item) =>
          String(item.id) === String(id)
            ? { ...item, quantity: Math.min(MAX_QUANTITY, Math.max(0, quantity)) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const value = useMemo(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0)
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0)
    return {
      items,
      count,
      subtotal,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    }
  }, [items, addItem, removeItem, setQuantity, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export default CartContext
