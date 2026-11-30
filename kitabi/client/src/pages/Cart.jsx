import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react'
import Cover from '../components/books/Cover'
import EmptyState from '../components/common/EmptyState'
import { Button, ButtonLink } from '../components/common/Button'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/utils'

const FREE_SHIPPING = 35
const SHIPPING_FEE = 4.95

export default function Cart() {
  const { items, subtotal, setQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="container-editorial py-20">
        <EmptyState
          eyebrow="Your bag"
          title="The bag is empty"
          description="Nothing collected yet. Browse the shelves and add a book or two."
          action={<ButtonLink to="/books">Browse the shelves</ButtonLink>}
        />
      </div>
    )
  }

  const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE
  const total = subtotal + shipping
  const remaining = Math.max(0, FREE_SHIPPING - subtotal)
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100)

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-col gap-4 border-b border-ink-18 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow-ed">Your bag</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none">
            The reading bag
          </h1>
        </div>
        <Link to="/books" className="link-ed">
          <ArrowLeft size={13} strokeWidth={1.6} /> Continue browsing
        </Link>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <ul className="divide-y divide-ink-08 border-y border-ink-18">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 py-5 sm:gap-6">
              <Link
                to={`/books/${item.id}`}
                className="w-20 shrink-0 border border-ink-18 bg-cream-soft p-1.5 sm:w-24"
              >
                <Cover book={item} compact />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[0.66rem] uppercase tracking-label text-ink-55">
                      {item.condition === 'used' ? 'Used' : 'New'} &middot;{' '}
                      {item.format === 'digital' ? 'Digital' : 'Print'}
                    </p>
                    <h2 className="mt-1 truncate font-display text-xl leading-tight">
                      <Link to={`/books/${item.id}`} className="transition-colors hover:text-gold">
                        {item.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-[0.66rem] uppercase tracking-[0.16em] text-ink-55">
                      {item.author}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.title} from bag`}
                    className="grid h-8 w-8 shrink-0 place-items-center text-ink-55 transition-colors hover:text-rust"
                  >
                    <Trash2 size={15} strokeWidth={1.5} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-9 items-center rounded-xs border border-ink-18 bg-cream-soft">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity - 1)}
                      className="grid h-9 w-8 place-items-center text-ink-55 transition-colors hover:text-ink"
                      aria-label="Decrease quantity"
                    >
                      <Minus size={12} strokeWidth={1.8} />
                    </button>
                    <span className="numeric-ed w-7 text-center text-[0.8rem]">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.id, item.quantity + 1)}
                      className="grid h-9 w-8 place-items-center text-ink-55 transition-colors hover:text-ink"
                      aria-label="Increase quantity"
                    >
                      <Plus size={12} strokeWidth={1.8} />
                    </button>
                  </div>
                  <span className="numeric-ed text-lg leading-none">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-ink-18 bg-cream-soft p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Order summary</h2>

          <div className="mt-5">
            <div className="h-px w-full bg-ink-08">
              <div className="h-px bg-gold transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2.5 flex items-center gap-2 text-[0.66rem] uppercase tracking-label text-ink-55">
              <Truck size={13} strokeWidth={1.5} className="text-gold" />
              {remaining > 0 ? (
                <>
                  Add <span className="numeric-ed">{formatPrice(remaining)}</span> for complimentary
                  delivery
                </>
              ) : (
                'Complimentary delivery unlocked'
              )}
            </p>
          </div>

          <dl className="mt-6 space-y-3 border-t border-ink-18 pt-5 text-sm font-normal">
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
            <div className="flex items-center justify-between border-t border-ink-18 pt-3 text-base">
              <dt className="font-display text-xl">Total</dt>
              <dd className="numeric-ed text-xl">{formatPrice(total)}</dd>
            </div>
          </dl>

          <Button className="mt-6 w-full" onClick={() => navigate('/checkout')}>
            Proceed to checkout
          </Button>

          <p className="mt-4 flex items-center justify-center gap-2 text-[0.66rem] uppercase tracking-label text-ink-55">
            <ShieldCheck size={13} strokeWidth={1.5} /> Secure checkout
          </p>
        </aside>
      </div>
    </div>
  )
}
