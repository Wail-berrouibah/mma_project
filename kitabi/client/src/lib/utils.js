export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function formatPrice(value) {
  if (value === null || value === undefined || value === '') return '\u2014'
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '\u2014'
  return `$${amount.toFixed(2)}`
}

export function formatDate(value, options) {
  if (!value) return '\u2014'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '\u2014'
  return date.toLocaleDateString('en-US', options || { month: 'short', day: 'numeric', year: 'numeric' })
}

export function hashString(value) {
  const text = String(value ?? '')
  let hash = 0
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index)
    hash |= 0
  }
  return Math.abs(hash)
}

const COVER_PALETTES = [
  { bg: '#173d32', fg: '#f5f0e6', accent: '#c6a568', edge: 'rgba(198, 165, 104, 0.55)' },
  { bg: '#f5f0e6', fg: '#173d32', accent: '#8c3a28', edge: 'rgba(23, 61, 50, 0.2)' },
  { bg: '#c6a568', fg: '#173d32', accent: '#173d32', edge: 'rgba(23, 61, 50, 0.3)' },
  { bg: '#8c3a28', fg: '#f5f0e6', accent: '#c6a568', edge: 'rgba(198, 165, 104, 0.55)' },
  { bg: '#2c5145', fg: '#f5f0e6', accent: '#e8dfcd', edge: 'rgba(232, 223, 205, 0.35)' },
  { bg: '#e8dfcd', fg: '#173d32', accent: '#8c3a28', edge: 'rgba(23, 61, 50, 0.2)' },
]

export function coverPalette(seed) {
  return COVER_PALETTES[hashString(seed) % COVER_PALETTES.length]
}

export function conditionLabel(value) {
  if (value === 'new') return 'New'
  if (value === 'used') return 'Used'
  return 'Pre-loved'
}

export function slugToLabel(value) {
  if (!value) return ''
  return String(value)
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
