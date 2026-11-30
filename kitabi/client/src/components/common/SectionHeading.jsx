import { cn } from '../../lib/utils'

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
  align = 'left',
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow-ed">{eyebrow}</p>}
        {title && (
          <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.02]">
            {title}
          </h2>
        )}
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-55">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
