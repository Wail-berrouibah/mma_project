import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ButtonLink } from '../components/common/Button'

export default function NotFound() {
  return (
    <div className="container-editorial py-24 lg:py-32">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-display text-[clamp(5rem,16vw,10rem)] leading-none text-gold/40">404</p>
        <p className="eyebrow-ed mt-2">A missing page</p>
        <h1 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,3.4rem)] leading-tight">
          This page has wandered off the shelf.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm font-normal leading-relaxed text-ink-55">
          The link may be old, or the page may have been moved. The library is still open,
          and there are plenty of books waiting.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">Return home</ButtonLink>
          <ButtonLink to="/books" variant="outline">
            Browse the shelves
          </ButtonLink>
        </div>
        <Link to="/contact" className="link-ed mt-8 justify-center">
          <ArrowLeft size={13} strokeWidth={1.6} /> Report a broken link
        </Link>
      </div>
    </div>
  )
}
