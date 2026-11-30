const STORAGE_KEY = 'kitabi_listings'

const DEFAULT_LISTINGS = [
  {
    id: 'L-1001',
    title: 'The Quiet Orchard',
    author: 'Elena Marchetti',
    category: 'fiction',
    condition: 'used',
    format: 'physical',
    price: 14,
    description: 'A gently read copy with a small inscription on the first page.',
    exchangeable: true,
    status: 'active',
    views: 128,
    createdAt: '2026-10-21T09:00:00.000Z',
  },
  {
    id: 'L-1002',
    title: 'A Grammar of Rain',
    author: 'Tomas Vale',
    category: 'poetry',
    condition: 'used',
    format: 'physical',
    price: 9.5,
    description: 'Near fine. Spine unbroken, kept away from sunlight.',
    exchangeable: true,
    status: 'active',
    views: 64,
    createdAt: '2026-10-14T14:30:00.000Z',
  },
  {
    id: 'L-1003',
    title: 'The Cartographer\u2019s Widow',
    author: 'Ingrid Solheim',
    category: 'fiction',
    condition: 'used',
    format: 'physical',
    price: 12,
    description: 'Read once. A lovely copy for a coastal shelf.',
    exchangeable: false,
    status: 'sold',
    views: 210,
    createdAt: '2026-09-29T11:10:00.000Z',
  },
  {
    id: 'L-1004',
    title: 'Notes from a Blue Room',
    author: 'Julian Ash',
    category: 'biography',
    condition: 'used',
    format: 'physical',
    price: 10,
    description: 'A working copy with a few pencil notes in the margins.',
    exchangeable: true,
    status: 'draft',
    views: 12,
    createdAt: '2026-09-18T16:45:00.000Z',
  },
]

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function write(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* storage unavailable */
  }
}

export function listListings() {
  const stored = read()
  if (stored) return stored
  write(DEFAULT_LISTINGS)
  return DEFAULT_LISTINGS
}

export function getListing(id) {
  return listListings().find((listing) => String(listing.id) === String(id)) || null
}

export function createListing(payload) {
  const listing = {
    id: `L-${Date.now()}`,
    status: 'active',
    views: 0,
    createdAt: new Date().toISOString(),
    ...payload,
  }
  write([listing, ...listListings()])
  return listing
}

export function updateListing(id, payload) {
  const listings = listListings()
  let updated = null
  const next = listings.map((listing) => {
    if (String(listing.id) !== String(id)) return listing
    updated = { ...listing, ...payload }
    return updated
  })
  write(next)
  return updated
}

export function deleteListing(id) {
  write(listListings().filter((listing) => String(listing.id) !== String(id)))
}
