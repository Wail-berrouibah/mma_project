import { ButtonLink } from '../common/Button'

export default function SellerBanner() {
  return (
    <section className="container-editorial py-16 lg:py-20">
      <div className="relative overflow-hidden border border-ink bg-ink px-6 py-14 text-cream sm:px-12 lg:px-16">
        <span className="pointer-events-none absolute inset-3 border border-gold/25" aria-hidden="true" />

        <div className="relative grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div>
            <p className="text-[0.66rem] uppercase tracking-label text-gold">
              For sellers, bookstores &amp; publishers
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02]">
              Turn your shelves into someone else&rsquo;s next chapter.
            </h2>
            <p className="mt-4 max-w-xl text-sm font-normal leading-relaxed text-cream/65">
              List a single book or an entire collection. Set your own price, offer an
              exchange, and reach readers who are already looking for exactly what you have.
            </p>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-6 border-t border-cream/15 pt-5">
              <div>
                <dt className="text-[0.66rem] uppercase tracking-label text-cream/45">Free to list</dt>
                <dd className="mt-1.5 font-display text-xl">Always</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-label text-cream/45">Payout</dt>
                <dd className="mt-1.5 font-display text-xl">Within 3 days</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-label text-cream/45">Readers</dt>
                <dd className="mt-1.5 font-display text-xl">12,400+</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ButtonLink to="/seller" variant="gold">
              Start selling
            </ButtonLink>
            <ButtonLink to="/exchange" variant="light">
              How exchange works
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  )
}
