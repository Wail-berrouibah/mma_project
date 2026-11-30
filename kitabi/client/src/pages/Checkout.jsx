import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Lock, ShieldCheck, Truck } from 'lucide-react'
import Cover from '../components/books/Cover'
import EmptyState from '../components/common/EmptyState'
import { Button, ButtonLink } from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { extractError } from '../services/authService'
import { createOrder } from '../services/orderService'
import { formatPrice } from '../lib/utils'

const FREE_SHIPPING = 35
const SHIPPING_FEE = 4.95

const FIELDS = [
  { name: 'name', label: 'Full name', placeholder: 'Elena Marchetti', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', placeholder: '+39 055 000 0000', autoComplete: 'tel' },
  { name: 'address', label: 'Street address', placeholder: '14 Via dei Libri', autoComplete: 'street-address', full: true },
  { name: 'city', label: 'City', placeholder: 'Florence', autoComplete: 'address-level2' },
  { name: 'postal', label: 'Postal code', placeholder: '50122', autoComplete: 'postal-code' },
  { name: 'country', label: 'Country', placeholder: 'Italy', autoComplete: 'country-name', full: true },
]

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postal: '',
    country: '',
  })
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState(null)

  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleCardChange = (event) => {
    const { name, value } = event.target
    setCard((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!items.length) {
      setError('Your bag is empty.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createOrder({
        items: items.map((item) => ({
          listingId: item.listingId || undefined,
          bookId: item.id,
          quantity: item.quantity,
        })),
        shipping: { ...form },
      })
      setOrder(created)
      clearCart()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(extractError(err, 'We could not complete the order. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (order) {
    return (
      <div className="container-editorial py-16 lg:py-24">
        <div className="mx-auto max-w-2xl border border-ink-18 bg-cream-soft p-8 text-center sm:p-12">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold bg-gold/15 text-ink">
            <Check size={24} strokeWidth={1.6} />
          </span>
          <p className="eyebrow-ed mt-6">Order confirmed</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3rem)] leading-tight">
            Thank you, {order.customer?.name?.split(' ')[0] || 'reader'}.
          </h1>
          <p className="mt-3 text-sm font-normal leading-relaxed text-ink-55">
            Your order <span className="numeric-ed text-ink">{order.reference || order.id}</span> is
            confirmed. A receipt has been sent to {order.email || 'your email address'}.
          </p>

          <div className="mt-8 divide-y divide-ink-08 border-y border-ink-18 text-left">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg leading-tight">{item.title}</p>
                  <p className="numeric-ed mt-0.5 text-[0.66rem] uppercase tracking-label text-ink-55">
                    {item.quantity} &times; {formatPrice(item.price)}
                  </p>
                </div>
                <span className="numeric-ed shrink-0 text-lg">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-[0.66rem] uppercase tracking-label text-ink-55">Total paid</span>
            <span className="numeric-ed text-2xl">{formatPrice(order.total)}</span>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/books">Continue browsing</ButtonLink>
            <ButtonLink to="/profile" variant="outline">
              View my account
            </ButtonLink>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          eyebrow="Checkout"
          title="There is nothing to check out"
          description="Your bag is empty. Add a book and return when you are ready."
          action={<ButtonLink to="/books">Browse the shelves</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-col gap-4 border-b border-ink-18 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow-ed">Checkout</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none">
            A few last details
          </h1>
        </div>
        <Link to="/cart" className="link-ed">
          <ArrowLeft size={13} strokeWidth={1.6} /> Back to bag
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="space-y-9">
          <section>
            <div className="flex items-center gap-3">
              <span className="numeric-ed grid h-7 w-7 place-items-center rounded-full border border-gold text-[0.66rem] text-ink">
                01
              </span>
              <h2 className="font-display text-2xl">Contact &amp; delivery</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <div key={field.name} className={field.full ? 'sm:col-span-2' : ''}>
                  <label htmlFor={field.name} className="label-ed">
                    {field.label}
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type || 'text'}
                    required={field.name !== 'phone'}
                    autoComplete={field.autoComplete}
                    placeholder={field.placeholder}
                    value={form[field.name]}
                    onChange={handleChange}
                    className="field-ed"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-ink-18 pt-8">
            <div className="flex items-center gap-3">
              <span className="numeric-ed grid h-7 w-7 place-items-center rounded-full border border-gold text-[0.66rem] text-ink">
                02
              </span>
              <h2 className="font-display text-2xl">Payment</h2>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_120px_100px]">
              <div className="sm:col-span-3">
                <label htmlFor="card-number" className="label-ed">
                  Card number
                </label>
                <input
                  id="card-number"
                  name="number"
                  inputMode="numeric"
                  placeholder="0000 0000 0000 0000"
                  value={card.number}
                  onChange={handleCardChange}
                  className="field-ed"
                />
              </div>
              <div>
                <label htmlFor="card-expiry" className="label-ed">
                  Expiry
                </label>
                <input
                  id="card-expiry"
                  name="expiry"
                  placeholder="MM / YY"
                  value={card.expiry}
                  onChange={handleCardChange}
                  className="field-ed"
                />
              </div>
              <div>
                <label htmlFor="card-cvc" className="label-ed">
                  CVC
                </label>
                <input
                  id="card-cvc"
                  name="cvc"
                  inputMode="numeric"
                  placeholder="123"
                  value={card.cvc}
                  onChange={handleCardChange}
                  className="field-ed"
                />
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 text-[0.66rem] uppercase tracking-label text-ink-55">
              <Lock size={13} strokeWidth={1.5} className="text-gold" />
              Demo checkout &mdash; no payment is processed
            </p>
          </section>

          {error && (
            <p className="border border-rust/25 bg-rust/5 px-4 py-3 text-sm text-rust">{error}</p>
          )}
        </div>

        <aside className="h-fit border border-ink-18 bg-cream-soft p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Your order</h2>

          <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="w-12 shrink-0 border border-ink-18 bg-cream p-1">
                  <Cover book={item} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base leading-tight">{item.title}</p>
                  <p className="numeric-ed mt-0.5 text-[0.66rem] uppercase tracking-label text-ink-55">
                    {item.quantity} &times; {formatPrice(item.price)}
                  </p>
                </div>
                <span className="numeric-ed shrink-0 text-sm">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-3 border-t border-ink-18 pt-4 text-sm font-normal">
            <div className="flex items-center justify-between">
              <dt className="text-ink-55">Subtotal</dt>
              <dd className="numeric-ed">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-ink-55">Delivery</dt>
              <dd>
                {shipping === 0 ? (
                  'Complimentary'
                ) : (
                  <span className="numeric-ed">{formatPrice(shipping)}</span>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-ink-18 pt-3">
              <dt className="font-display text-xl">Total</dt>
              <dd className="numeric-ed text-xl">{formatPrice(total)}</dd>
            </div>
          </dl>

          <Button type="submit" className="mt-6 w-full" disabled={submitting}>
            {submitting ? 'Placing order' : 'Place order'}
          </Button>

          <div className="mt-4 space-y-2 text-[0.66rem] uppercase tracking-label text-ink-55">
            <p className="flex items-center gap-2">
              <ShieldCheck size={13} strokeWidth={1.5} /> Secure checkout
            </p>
            <p className="flex items-center gap-2">
              <Truck size={13} strokeWidth={1.5} /> Tracked delivery
            </p>
          </div>
        </aside>
      </form>
    </div>
  )
}
