import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Quote } from 'lucide-react'
import Welcome from '../components/home/Welcome'
import QuickAccess from '../components/home/QuickAccess'
import FeaturedCollections from '../components/home/FeaturedCollections'
import DiscoverySection from '../components/home/DiscoverySection'
import SellerBanner from '../components/home/SellerBanner'
import Loader from '../components/common/Loader'
import ErrorState from '../components/common/ErrorState'
import { fetchBooks, fetchCategories } from '../services/dataService'

const INITIAL = {
  loading: true,
  error: '',
  featured: null,
  newBooks: [],
  rated: [],
  categories: [],
}

export default function Home() {
  const [state, setState] = useState(INITIAL)

  const load = async () => {
    setState((current) => ({ ...current, loading: true, error: '' }))
    try {
      const [featuredResult, newResult, ratedResult, categories] = await Promise.all([
        fetchBooks({ sort: 'rating', limit: 1 }),
        fetchBooks({ sort: 'newest', limit: 9 }),
        fetchBooks({ sort: 'rating', limit: 4 }),
        fetchCategories(),
      ])

      const featured = featuredResult.books[0] || null
      const newBooks = newResult.books
        .filter((book) => String(book.id) !== String(featured?.id))
        .slice(0, 8)

      setState({
        loading: false,
        error: '',
        featured,
        newBooks,
        rated: ratedResult.books,
        categories,
      })
    } catch (error) {
      setState((current) => ({
        ...current,
        loading: false,
        error: error?.message || 'Unable to open the library right now.',
      }))
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (state.loading) {
    return <Loader label="Opening the library" className="py-32" />
  }

  if (state.error) {
    return (
      <div className="container-editorial py-24">
        <ErrorState title="The library is quiet" message={state.error} onRetry={load} />
      </div>
    )
  }

  return (
    <>
      <Welcome featuredBook={state.featured} />
      <QuickAccess />
      <FeaturedCollections categories={state.categories} />

      <DiscoverySection
        eyebrow="New on the shelves"
        title="Recently added"
        description="The latest titles to arrive in the reading room, gathered from readers, stores, and publishers."
        books={state.newBooks}
        action={
          <Link to="/books" className="link-ed">
            View all books
            <ArrowRight size={13} strokeWidth={1.6} />
          </Link>
        }
      />

      <section className="border-y border-ink-18 bg-cream-soft">
        <div className="container-editorial py-16 text-center">
          <Quote size={22} strokeWidth={1.2} className="mx-auto text-gold" />
          <blockquote className="mx-auto mt-6 max-w-3xl font-display text-[clamp(1.6rem,3.2vw,2.5rem)] italic leading-[1.18] text-ink">
            &ldquo;A room without books is like a body without a soul.&rdquo;
          </blockquote>
          <p className="mt-5 text-[0.66rem] uppercase tracking-label text-ink-55">
            Cicero &middot; In defence of the reading room
          </p>
        </div>
      </section>

      <DiscoverySection
        eyebrow={"Readers\u2019 favourites"}
        title="Highly rated this season"
        description="The books our readers keep recommending, rereading, and passing along."
        books={state.rated}
        action={
          <Link to="/books?sort=rating" className="link-ed">
            Browse top rated
            <ArrowRight size={13} strokeWidth={1.6} />
          </Link>
        }
      />

      <SellerBanner />
    </>
  )
}
