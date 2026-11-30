import { cn } from '../../lib/utils'

const TONES = {
  new: 'border-ink-18 bg-cream text-ink',
  used: 'border-rust/30 bg-rust/10 text-rust',
  digital: 'border-ink bg-ink text-cream',
  exchange: 'border-gold/60 bg-gold/15 text-ink',
  gold: 'border-gold bg-gold text-ink',
  outline: 'border-ink-28 bg-transparent text-ink-55',
  sold: 'border-ink-18 bg-ink-08 text-ink-55',
}

export default function Badge({ tone = 'outline', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-xs border px-2.5 py-1 text-[0.66rem] font-medium uppercase leading-none tracking-label',
        TONES[tone] || TONES.outline,
        className,
      )}
    >
      {children}
    </span>
  )
}
