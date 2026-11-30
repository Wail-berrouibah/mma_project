import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Eye, Package, Pencil, Plus, Trash2, TrendingUp } from 'lucide-react'
import Cover from '../components/books/Cover'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import Loader from '../components/common/Loader'
import { Button, ButtonLink } from '../components/common/Button'
import { deleteListing, listMyListings, updateListing } from '../services/listingService'
import { listSellerOrders } from '../services/orderService'
import { extractError } from '../services/authService'
import { cn, conditionLabel, formatDate, formatPrice } from '../lib/utils'

const TABS = [
  { value: 'listings', label: 'My listings' },
  { value: 'orders', label: 'Orders' },
]

function statusTone(status) {
  if (status === 'active') return 'gold'
  if (status === 'sold') return 'sold'
  return 'outline'
}

export default function SellerDashboard() {
  const [listings, setListings] = useState([])
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('listings')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [listingData, orderData] = await Promise.all([
        listMyListings({ limit: 200 }),
        listSellerOrders(),
      ])
      setListings(listingData)
      setOrders(orderData)
    } catch (err) {
      setError(extractError(err, 'Unable to load your dashboard.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const active = listings.filter((listing) => listing.status === 'active').length
    const views = listings.reduce((total, listing) => total + (Number(listing.views) || 0), 0)
    const sold = orders.reduce(
      (total, order) =>
        total +
        (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      0,
    )
    const revenue = orders.reduce(
      (total, order) => total + Number(order.sellerTotal ?? order.total ?? 0),
      0,
    )
    return [
      { label: 'Active listings', value: active, icon: BookOpen },
      { label: 'Total views', value: views, icon: Eye },
      { label: 'Books sold', value: sold, icon: Package },
      { label: 'Revenue', value: formatPrice(revenue), icon: TrendingUp },
    ]
  }, [listings, orders])

  const handleDelete = async (listing) => {
    if (!window.confirm(`Remove "${listing.title}" from your shelf?`)) return
    try {
      await deleteListing(listing.id)
      await load()
    } catch (err) {
      setError(extractError(err, 'Unable to delete this listing.'))
    }
  }

  const toggleStatus = async (listing) => {
    try {
      await updateListing(listing.id, {
        status: listing.status === 'active' ? 'sold' : 'active',
      })
      await load()
    } catch (err) {
      setError(extractError(err, 'Unable to update the listing.'))
    }
  }

  if (loading) {
    return <Loader label="Opening your shelf" className="py-32" />
  }

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-col gap-5 border-b border-ink-18 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow-ed">Seller dashboard</p>
          <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none">
            Your shelf, in numbers
          </h1>
          <p className="mt-3 max-w-xl text-sm font-normal leading-relaxed text-ink-55">
            Manage your listings, follow orders, and keep the books moving.
          </p>
        </div>
        <ButtonLink to="/seller/listings/new">
          <Plus size={14} strokeWidth={1.8} /> New listing
        </ButtonLink>
      </div>

      {error && (
        <p className="mt-6 border border-rust/25 bg-rust/5 px-4 py-3 text-sm text-rust">{error}</p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="border border-ink-18 bg-cream-soft p-5">
              <div className="flex items-center justify-between">
                <p className="text-[0.66rem] uppercase tracking-label text-ink-55">{stat.label}</p>
                <Icon size={15} strokeWidth={1.4} className="text-gold" />
              </div>
              <p className="numeric-ed mt-3 text-3xl leading-none">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-10 flex items-center gap-6 border-b border-ink-18">
        {TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={cn(
              'relative pb-3 text-[0.66rem] font-medium uppercase tracking-label transition-colors',
              tab === item.value ? 'text-ink' : 'text-ink-55 hover:text-ink',
            )}
          >
            {item.label}
            {tab === item.value && <span className="absolute inset-x-0 -bottom-px h-px bg-ink" />}
          </button>
        ))}
      </div>

      {tab === 'listings' ? (
        listings.length === 0 ? (
          <EmptyState
            className="mt-8"
            eyebrow="Your shelf"
            title="No listings yet"
            description="Add your first book and it will appear here, ready for a new reader."
            action={<ButtonLink to="/seller/listings/new">Create a listing</ButtonLink>}
          />
        ) : (
          <ul className="mt-6 divide-y divide-ink-08 border-y border-ink-18">
            {listings.map((listing) => {
              const preview = {
                ...listing,
                category: { name: listing.category?.name || 'Book' },
                year: new Date(listing.createdAt).getFullYear(),
              }
              return (
                <li key={listing.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
                  <Link
                    to={`/seller/listings/${listing.id}/edit`}
                    className="w-14 shrink-0 border border-ink-18 bg-cream-soft p-1"
                  >
                    <Cover book={preview} compact />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={statusTone(listing.status)}>{listing.status}</Badge>
                      <Badge tone={listing.condition === 'used' ? 'used' : 'new'}>
                        {conditionLabel(listing.condition)}
                      </Badge>
                      {listing.format === 'digital' && <Badge tone="digital">Digital</Badge>}
                      {listing.exchangeable && <Badge tone="exchange">Exchange</Badge>}
                    </div>
                    <h2 className="mt-2 truncate font-display text-xl leading-tight">
                      {listing.title}
                    </h2>
                    <p className="mt-0.5 text-[0.66rem] uppercase tracking-[0.16em] text-ink-55">
                      {listing.author} &middot;{' '}
                      <span className="numeric-ed">{formatDate(listing.createdAt)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-6 sm:gap-8">
                    <div className="text-right">
                      <p className="numeric-ed text-lg leading-none">{formatPrice(listing.price)}</p>
                      <p className="mt-1 text-[0.66rem] uppercase tracking-label text-ink-55">
                        <span className="numeric-ed">{listing.views || 0}</span> views &middot;{' '}
                        <span className="numeric-ed">{listing.stock}</span> in stock
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => toggleStatus(listing)}>
                        {listing.status === 'active' ? 'Mark sold' : 'Relist'}
                      </Button>
                      <ButtonLink
                        to={`/seller/listings/${listing.id}/edit`}
                        variant="outline"
                        size="sm"
                      >
                        <Pencil size={12} strokeWidth={1.6} /> Edit
                      </ButtonLink>
                      <button
                        type="button"
                        onClick={() => handleDelete(listing)}
                        aria-label={`Delete ${listing.title}`}
                        className="grid h-8 w-8 place-items-center text-ink-55 transition-colors hover:text-rust"
                      >
                        <Trash2 size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )
      ) : orders.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={Package}
          eyebrow="Orders"
          title="No orders yet"
          description="When a reader buys one of your books, the order will appear here."
          action={<ButtonLink to="/books" variant="outline">Browse the shelves</ButtonLink>}
        />
      ) : (
        <div className="mt-6 overflow-x-auto border border-ink-18 bg-cream-soft">
          <table className="w-full min-w-[620px] text-left">
            <thead>
              <tr className="border-b border-ink-18 text-[0.66rem] uppercase tracking-label text-ink-55">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Buyer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Your total</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-08 text-sm font-normal">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="numeric-ed px-4 py-3.5 font-medium text-ink">
                    {order.reference || order.id}
                  </td>
                  <td className="numeric-ed px-4 py-3.5 text-ink-55">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-3.5 text-ink-55">{order.shipping?.name || '\u2014'}</td>
                  <td className="numeric-ed px-4 py-3.5 text-ink-55">{order.items?.length || 0}</td>
                  <td className="numeric-ed px-4 py-3.5">
                    {formatPrice(order.sellerTotal ?? order.total)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="gold">{order.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-12 border border-gold-30 bg-gold/10 p-6">
        <p className="text-[0.66rem] uppercase tracking-label text-ink-55">A note on payouts</p>
        <p className="mt-2 max-w-2xl text-sm font-normal leading-relaxed text-ink-80">
          Kitabi never charges a listing fee. When a book sells, the amount is released to
          your account within three working days, after delivery is confirmed.
        </p>
        <Link to="/contact" className="link-ed mt-4">
          Questions about selling
        </Link>
      </div>
    </div>
  )
}
