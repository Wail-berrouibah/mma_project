import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

const VARIANTS = {
  primary: '',
  outline: 'border-ink-28 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-cream',
  light: 'border-cream/40 bg-cream text-ink hover:border-gold hover:bg-gold',
  gold: 'border-gold bg-gold text-ink hover:border-ink hover:bg-ink hover:text-cream',
  ghost: 'border-transparent bg-transparent text-ink-55 hover:bg-transparent hover:text-ink',
}

const SIZES = {
  sm: 'px-4 py-2 text-[0.66rem]',
  md: '',
  lg: 'px-8 py-3.5',
}

function classes(variant, size, className) {
  return cn('btn-ed', VARIANTS[variant], SIZES[size], className)
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }) {
  return <button type={type} className={classes(variant, size, className)} {...props} />
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, ...props }) {
  return (
    <Link to={to} className={classes(variant, size, className)} {...props}>
      {children}
    </Link>
  )
}

export default Button
