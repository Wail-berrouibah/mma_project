import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, Repeat, Send, X } from 'lucide-react'
import Cover from '../components/books/Cover'
import Badge from '../components/common/Badge'
import Loader from '../components/common/Loader'
import ErrorState from '../components/common/ErrorState'
import { Button, ButtonLink } from '../components/common/Button'
import { fetchBooks } from '../services/dataService'
import { conditionLabel, formatPrice } from '../lib/utils'

const STEPS = [
  {
    number: '01',
    title: 'Choose a book',
    text: 'Find a title marked for exchange. These are books their readers are ready to pass on.',
  },
  {
    number: '02',
    title: 'Offer one in return',
    text: 'Tell the owner what you have on your shelf. A condition note and a few words are enough.',
  },
  {
    number: '03',
    title: 'Post & receive',
    text: 'Once the offer is accepted, you each send a book. Kitabi keeps the addresses private.',
  },
]

const FAQS = [
  {
    question: 'Is there a fee to exchange?',
    answer: 'No. Exchanges are free to arrange. You only pay the postage to send your book.',
  },
  {
    question: 'What condition should the book be in?',
    answer: 'Good enough to be read and loved again. Mention any marks, inscriptions, or wear in your offer.',
  },
  {
    question: 'What if the offer is declined?',
    answer: 'Nothing happens. You can offer a different book, or buy the title outright instead.',
  },
  {
    question: 'Can I exchange digital books?',
    answer: 'No. Digital editions cannot be passed on, so exchange is limited to print books.',
  },
]

export default function Exchange() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [sent, setSent] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const result = await fetchBooks({ format: 'physical', sort: 'rating', limit: 24 })
      setBooks(result.books.filter((book) => book.exchangeable).slice(0, 8))
    } catch (err) {
      setError(err?.message || 'Unable to load the exchange shelf.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (!selected) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (event) => {
      if (event.key === 'Escape') closeModal()
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', handleKey)
    }
  }, [selected])

  const closeModal = () => {
    setSelected(null)
    setSent(false)
  }

  const handleRequest = (event) => {
    event.preventDefault()
    setSent(true)
  }

  return (
    <div>
      <section className="bg-ink text-cream">
        <div className="container-editorial py-16 lg:py-24">
          <div className="relative border border-gold/25 px-6 py-12 sm:px-12 lg:px-16">
            <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
              <div>
                <p className="text-[0.66rem] uppercase tracking-label text-gold">The exchange</p>
                <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.8rem,6vw,4.8rem)] leading-[0.98]">
                  Pass a book
                  <span className="block italic text-gold">on.</span>
                </h1>
                <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-cream/65">
                  A finished book should not sit still. Offer it to another reader, receive one
                  in return, and keep the story moving.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 lg:justify-end">
                <a href="#exchange-shelf" className="btn-ed-light">
                  Browse the exchange
                </a>
                <Link
                  to="/seller/listings/new"
                  className="btn-ed-outline border-cream/30 text-cream hover:border-gold hover:bg-gold hover:text-ink"
                >
                  List a book to swap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-14 lg:py-20">
        <p className="eyebrow-ed">How it works</p>
        <h2 className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight">
          Three quiet steps, and a book changes hands.
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="border border-ink-18 bg-cream-soft p-6">
              <div className="flex items-center justify-between">
                <span className="numeric-ed text-sm text-gold">{step.number}</span>
                <Repeat size={15} strokeWidth={1.4} className="text-ink-28" />
              </div>
              <h3 className="mt-6 font-display text-2xl leading-tight">{step.title}</h3>
              <p className="mt-2 text-[0.9rem] font-normal leading-relaxed text-ink-55">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="exchange-shelf" className="border-y border-ink-18 bg-cream-soft">
        <div className="container-editorial py-14 lg:py-20">
          <div className="flex flex-col gap-4 border-b border-ink-18 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow-ed">Available now</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight">
                Books looking for a new reader
              </h2>
            </div>
            <Link to="/books?condition=used" className="link-ed">
              All pre-loved books
              <ArrowRight size={13} strokeWidth={1.6} />
            </Link>
          </div>

          <div className="mt-8">
            {error ? (
              <ErrorState message={error} onRetry={load} />
            ) : loading ? (
              <Loader label="Gathering the exchange shelf" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {books.map((book) => (
                  <article key={book.id} className="flex flex-col border border-ink-18 bg-cream p-4">
                    <Link to={`/books/${book.id}`} className="block">
                      <Cover book={book} compact />
                    </Link>
                    <div className="mt-3 flex items-center gap-1.5">
                      <Badge tone="used">{conditionLabel(book.condition)}</Badge>
                      <Badge tone="exchange">Exchange</Badge>
                    </div>
                    <h3 className="mt-2 font-display text-lg leading-tight">{book.title}</h3>
                    <p className="mt-1 text-[0.66rem] uppercase tracking-[0.16em] text-ink-55">
                      {book.author}
                    </p>
                    <p className="mt-2 text-[0.7rem] font-normal text-ink-55">
                      Owned by {book.seller?.name || 'a Kitabi reader'}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                      <span className="numeric-ed text-base">{formatPrice(book.price)}</span>
                      <Button variant="outline" size="sm" onClick={() => setSelected(book)}>
                        Request
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-editorial py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow-ed">Good to know</p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-tight">
              Questions, answered
            </h2>
            <p className="mt-4 max-w-sm text-sm font-normal leading-relaxed text-ink-55">
              If something is not covered here, the reading room is always happy to help.
            </p>
            <ButtonLink to="/contact" variant="outline" size="sm" className="mt-6">
              Contact us
            </ButtonLink>
          </div>

          <div className="divide-y divide-ink-08 border-y border-ink-18">
            {FAQS.map((item) => (
              <details key={item.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.9rem] font-medium text-ink">
                  {item.question}
                  <span className="text-ink-55 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-xl text-[0.9rem] font-normal leading-relaxed text-ink-55">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-4 sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div className="w-full max-w-lg border border-ink-18 bg-cream p-6 sm:p-8" role="dialog" aria-modal="true" aria-label={`Request an exchange for ${selected.title}`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow-ed">Request an exchange</p>
                <h2 className="mt-2 font-display text-2xl leading-tight">{selected.title}</h2>
                <p className="mt-1 text-[0.66rem] uppercase tracking-label text-ink-55">
                  {selected.author}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="grid h-8 w-8 place-items-center text-ink-55 transition-colors hover:text-ink"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {sent ? (
              <div className="mt-8 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-gold bg-gold/15 text-ink">
                  <Check size={22} strokeWidth={1.6} />
                </span>
                <p className="mt-5 font-display text-2xl">Your offer is on its way.</p>
                <p className="mt-2 text-sm font-normal leading-relaxed text-ink-55">
                  The owner will reply by email. If they accept, you will arrange the swap
                  directly and privately.
                </p>
                <Button variant="outline" size="sm" className="mt-6" onClick={closeModal}>
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleRequest} className="mt-6 space-y-4">
                <div className="flex items-center gap-3 border border-ink-18 bg-cream-soft p-3">
                  <span className="w-10 shrink-0">
                    <Cover book={selected} compact />
                  </span>
                  <div>
                    <p className="text-[0.66rem] uppercase tracking-label text-ink-55">
                      You are offering
                    </p>
                    <p className="mt-1 text-[0.78rem] font-normal text-ink-80">
                      One print book of your choice
                    </p>
                  </div>
                  <BookOpen size={16} strokeWidth={1.4} className="ml-auto text-gold" />
                </div>

                <div>
                  <label htmlFor="exchange-book" className="label-ed">
                    The book you would offer
                  </label>
                  <input
                    id="exchange-book"
                    required
                    placeholder="Title and author"
                    className="field-ed"
                  />
                </div>

                <div>
                  <label htmlFor="exchange-email" className="label-ed">
                    Your email
                  </label>
                  <input
                    id="exchange-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="field-ed"
                  />
                </div>

                <div>
                  <label htmlFor="exchange-note" className="label-ed">
                    A short note
                  </label>
                  <textarea
                    id="exchange-note"
                    rows={3}
                    placeholder="The condition of your book, and why you would like this one..."
                    className="field-ed resize-y"
                  />
                </div>

                <Button type="submit" className="w-full">
                  <Send size={14} strokeWidth={1.6} /> Send exchange request
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
