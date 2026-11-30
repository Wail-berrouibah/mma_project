import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Info } from 'lucide-react'
import Cover from '../components/books/Cover'
import Badge from '../components/common/Badge'
import Loader from '../components/common/Loader'
import { Button } from '../components/common/Button'
import { extractError } from '../services/authService'
import { fetchCategories } from '../services/dataService'
import { createListing, getListing, updateListing } from '../services/listingService'
import { formatPrice } from '../lib/utils'

const EMPTY = {
  title: '',
  author: '',
  category: 'fiction',
  condition: 'used',
  format: 'physical',
  price: '',
  description: '',
  exchangeable: true,
  status: 'active',
}

const FALLBACK_CATEGORIES = [
  { slug: 'fiction', name: 'Fiction' },
  { slug: 'non-fiction', name: 'Non-Fiction' },
  { slug: 'poetry', name: 'Poetry' },
  { slug: 'history', name: 'History' },
  { slug: 'science', name: 'Science' },
  { slug: 'children', name: 'Children' },
  { slug: 'biography', name: 'Biography' },
  { slug: 'art-design', name: 'Art & Design' },
]

export default function ListingForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [loading, setLoading] = useState(editing)
  const [missing, setMissing] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCategories()
      .then((items) => {
        if (items?.length) setCategories(items)
      })
      .catch(() => setCategories(FALLBACK_CATEGORIES))
  }, [])

  useEffect(() => {
    if (!editing) return undefined

    let active = true
    setLoading(true)

    getListing(id)
      .then((listing) => {
        if (!active) return
        if (!listing) {
          setMissing(true)
          return
        }
        setForm({
          ...EMPTY,
          title: listing.title || '',
          author: listing.author || '',
          category: listing.category?.slug || 'fiction',
          condition: listing.condition || 'used',
          format: listing.format || 'physical',
          price: listing.price === null || listing.price === undefined ? '' : listing.price,
          description: listing.description || '',
          exchangeable: Boolean(listing.exchangeable),
          status: listing.status || 'active',
        })
      })
      .catch(() => {
        if (active) setMissing(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [editing, id])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((current) => {
      const next = { ...current, [name]: type === 'checkbox' ? checked : value }
      if (name === 'format' && value === 'digital') next.exchangeable = false
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const price = Number(form.price)
    if (!form.title.trim() || !form.author.trim()) {
      setError('A title and author are required.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Enter a price greater than zero.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        category: form.category,
        condition: form.condition,
        format: form.format,
        description: form.description.trim(),
        price: Number(price.toFixed(2)),
        exchangeable: form.format === 'digital' ? false : form.exchangeable,
        status: editing ? form.status : 'active',
      }

      if (editing) await updateListing(id, payload)
      else await createListing(payload)

      navigate('/seller')
    } catch (err) {
      setError(extractError(err, 'Unable to save this listing. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const categoryName =
    categories.find((item) => item.slug === form.category)?.name || 'Edition'

  if (loading) {
    return <Loader label="Opening your listing" className="py-32" />
  }

  if (missing) {
    return (
      <div className="container-editorial py-24">
        <div className="mx-auto max-w-lg border border-ink-18 bg-cream-soft p-8 text-center">
          <p className="eyebrow-ed">Listing not found</p>
          <h1 className="mt-3 font-display text-3xl">That listing is no longer here.</h1>
          <p className="mt-3 text-sm font-normal leading-relaxed text-ink-55">
            It may have been removed. Return to your dashboard to see the books still on your
            shelf.
          </p>
          <Link to="/seller" className="btn-ed mt-6">
            Back to the dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="border-b border-ink-18 pb-6">
        <Link to="/seller" className="link-ed">
          <ArrowLeft size={13} strokeWidth={1.6} /> Seller dashboard
        </Link>
        <p className="eyebrow-ed mt-5">{editing ? 'Edit listing' : 'New listing'}</p>
        <h1 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none">
          {editing ? 'Refine your listing' : 'Place a book on the shelf'}
        </h1>
        <p className="mt-3 max-w-xl text-sm font-normal leading-relaxed text-ink-55">
          A few honest details are all a reader needs. You can update this listing at any time.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14"
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="label-ed">
                Title
              </label>
              <input
                id="title"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="The Quiet Orchard"
                className="field-ed"
              />
            </div>

            <div>
              <label htmlFor="author" className="label-ed">
                Author
              </label>
              <input
                id="author"
                name="author"
                required
                value={form.author}
                onChange={handleChange}
                placeholder="Elena Marchetti"
                className="field-ed"
              />
            </div>

            <div>
              <label htmlFor="category" className="label-ed">
                Category
              </label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className="field-ed"
              >
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="condition" className="label-ed">
                Condition
              </label>
              <select
                id="condition"
                name="condition"
                value={form.condition}
                onChange={handleChange}
                className="field-ed"
              >
                <option value="new">New</option>
                <option value="used">Used &mdash; good</option>
              </select>
            </div>

            <div>
              <label htmlFor="format" className="label-ed">
                Format
              </label>
              <select
                id="format"
                name="format"
                value={form.format}
                onChange={handleChange}
                className="field-ed"
              >
                <option value="physical">Print</option>
                <option value="digital">Digital</option>
              </select>
            </div>

            <div>
              <label htmlFor="price" className="label-ed">
                Price (USD)
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.price}
                onChange={handleChange}
                placeholder="14.00"
                className="field-ed"
              />
            </div>

            {editing && (
              <div>
                <label htmlFor="status" className="label-ed">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="field-ed"
                >
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="sold">Sold</option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="description" className="label-ed">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              placeholder="A gently read copy, with a small inscription on the first page..."
              className="field-ed resize-y"
            />
            <p className="mt-2 flex items-center gap-1.5 text-[0.66rem] text-ink-55">
              <Info size={12} strokeWidth={1.6} />
              Mention the condition, edition, and anything a reader should know.
            </p>
          </div>

          <label
            htmlFor="exchangeable"
            className={`flex cursor-pointer items-start gap-3 border border-ink-18 bg-cream-soft p-4 ${
              form.format === 'digital' ? 'cursor-not-allowed opacity-50' : ''
            }`}
          >
            <input
              id="exchangeable"
              name="exchangeable"
              type="checkbox"
              checked={form.exchangeable}
              onChange={handleChange}
              disabled={form.format === 'digital'}
              className="mt-0.5 h-4 w-4 accent-[#173d32]"
            />
            <span>
              <span className="block text-[0.66rem] font-medium uppercase tracking-label text-ink">
                Open to exchange
              </span>
              <span className="mt-1 block text-[0.76rem] font-normal leading-relaxed text-ink-55">
                Allow readers to offer another book in return. Digital editions cannot be
                exchanged.
              </span>
            </span>
          </label>

          {error && (
            <p className="border border-rust/25 bg-rust/5 px-4 py-3 text-sm text-rust">{error}</p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              <Check size={14} strokeWidth={1.8} />
              {saving ? 'Saving' : editing ? 'Save changes' : 'Publish listing'}
            </Button>
            <Link to="/seller" className="btn-ed-outline">
              Cancel
            </Link>
          </div>
        </div>

        <aside className="h-fit border border-ink-18 bg-cream-soft p-5 lg:sticky lg:top-28">
          <p className="text-[0.66rem] uppercase tracking-label text-ink-55">Preview</p>
          <div className="mt-4 border border-ink-18 bg-cream p-3">
            <Cover
              book={{
                title: form.title || 'Your title',
                author: form.author || 'Your name',
                category: { name: categoryName },
                format: form.format,
                year: new Date().getFullYear(),
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone={form.condition === 'used' ? 'used' : 'new'}>{form.condition}</Badge>
            <Badge tone={form.format === 'digital' ? 'digital' : 'outline'}>
              {form.format === 'digital' ? 'Digital' : 'Print'}
            </Badge>
            {form.exchangeable && <Badge tone="exchange">Exchange</Badge>}
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-ink-18 pt-4">
            <span className="text-[0.66rem] uppercase tracking-label text-ink-55">Your price</span>
            <span className="numeric-ed text-2xl leading-none">
              {formatPrice(form.price || 0)}
            </span>
          </div>

          <p className="mt-5 text-[0.72rem] font-normal leading-relaxed text-ink-55">
            Listings are free. Kitabi only takes a small fee when a book sells, and pays out
            within three working days of delivery.
          </p>
        </aside>
      </form>
    </div>
  )
}
