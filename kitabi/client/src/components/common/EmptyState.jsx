import { BookOpen } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function EmptyState({
  icon: Icon = BookOpen,
  eyebrow,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center border border-dashed border-ink-18 bg-cream-soft px-6 py-16 text-center',
        className,
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-xs border border-gold-30 text-gold">
        <Icon size={20} strokeWidth={1.4} />
      </span>
      {eyebrow && <p className="eyebrow-ed mt-6">{eyebrow}</p>}
      {title && <h2 className="mt-3 font-display text-3xl leading-tight">{title}</h2>}
      {description && (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-55">{description}</p>
      )}
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}
