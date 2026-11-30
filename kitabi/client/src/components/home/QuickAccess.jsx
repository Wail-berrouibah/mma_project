import { Link } from 'react-router-dom'
import { ArrowUpRight, BookMarked, BookOpen, Repeat, Store } from 'lucide-react'

const TILES = [
  {
    label: 'Discover',
    caption: 'New arrivals & editors\u2019 picks',
    to: '/books',
    icon: BookOpen,
  },
  {
    label: 'Digital library',
    caption: 'Instant downloads, always with you',
    to: '/digital',
    icon: BookMarked,
  },
  {
    label: 'Book exchange',
    caption: 'Swap the books you have finished',
    to: '/exchange',
    icon: Repeat,
  },
  {
    label: 'Sell a book',
    caption: 'List a title in a few quiet minutes',
    to: '/seller',
    icon: Store,
  },
]

export default function QuickAccess() {
  return (
    <section className="border-b border-ink-18 bg-cream-soft">
      <div className="container-editorial py-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TILES.map((tile) => {
            const Icon = tile.icon
            return (
              <Link
                key={tile.label}
                to={tile.to}
                className="group flex items-center gap-4 border border-ink-18 bg-cream p-4 transition-colors duration-300 ease-editorial hover:border-ink hover:bg-ink hover:text-cream"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xs border border-ink-18 text-ink-80 transition-colors group-hover:border-gold/50 group-hover:text-gold">
                  <Icon size={19} strokeWidth={1.4} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg leading-tight">{tile.label}</span>
                  <span className="mt-1 block truncate text-[0.66rem] uppercase tracking-[0.14em] text-ink-55 transition-colors group-hover:text-cream/55">
                    {tile.caption}
                  </span>
                </span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  className="shrink-0 text-ink-28 transition-colors group-hover:text-gold"
                />
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
