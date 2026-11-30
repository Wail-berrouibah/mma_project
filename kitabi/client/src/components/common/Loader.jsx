import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Loader({ label = 'Loading', className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-20 text-ink-55', className)}>
      <Loader2 size={20} className="animate-spin" strokeWidth={1.5} />
      <span className="text-[0.66rem] uppercase tracking-label">{label}</span>
    </div>
  )
}
