import { useState } from 'react'
import { Check, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { Button } from '../components/common/Button'

const SUBJECTS = [
  'A question about an order',
  'Selling and listings',
  'The book exchange',
  'A digital edition',
  'Something else',
]

const DETAILS = [
  {
    icon: MapPin,
    label: 'Visit the reading room',
    lines: ['14 Via dei Libri', 'Florence, Italy'],
  },
  {
    icon: Mail,
    label: 'Write to us',
    lines: ['hello@kitabi.local'],
  },
  {
    icon: Phone,
    label: 'Call the desk',
    lines: ['+39 055 000 0000'],
  },
  {
    icon: Clock,
    label: 'Opening hours',
    lines: ['Mon\u2013Sat, 9\u201318', 'Sunday, by appointment'],
  },
]

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: SUBJECTS[0], message: '' })
  const [sent, setSent] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSent(true)
  }

  return (
    <div>
      <section className="border-b border-ink-18 bg-cream-soft">
        <div className="container-editorial py-14 lg:py-20">
          <p className="eyebrow-ed">Contact</p>
          <h1 className="display-ed mt-4 max-w-3xl text-[clamp(2.8rem,6vw,4.8rem)]">
            The reading room
            <span className="block italic text-gold">is listening.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base font-normal leading-relaxed text-ink-80">
            Questions about an order, a listing, or a book you cannot find? Write to us and a
            real person will answer.
          </p>
        </div>
      </section>

      <div className="container-editorial py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="border border-ink-18 bg-cream-soft p-6 sm:p-8">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full border border-gold bg-gold/15 text-ink">
                  <Check size={24} strokeWidth={1.6} />
                </span>
                <h2 className="mt-6 font-display text-3xl">Your note has arrived.</h2>
                <p className="mt-3 max-w-sm text-sm font-normal leading-relaxed text-ink-55">
                  Thank you, {form.name?.split(' ')[0] || 'reader'}. We will reply to{' '}
                  {form.email || 'your email address'} within one working day.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-7"
                  onClick={() => {
                    setSent(false)
                    setForm({ name: '', email: '', subject: SUBJECTS[0], message: '' })
                  }}
                >
                  Send another note
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="label-ed">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Elena Marchetti"
                      className="field-ed"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="label-ed">
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="field-ed"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="label-ed">
                    Subject
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    className="field-ed"
                  >
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="label-ed">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    required
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us what you need, with any order or listing number..."
                    className="field-ed resize-y"
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto">
                  <Send size={14} strokeWidth={1.6} /> Send message
                </Button>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            {DETAILS.map((detail) => {
              const Icon = detail.icon
              return (
                <div key={detail.label} className="border border-ink-18 bg-cream-soft p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center border border-gold-30 text-gold">
                      <Icon size={16} strokeWidth={1.4} />
                    </span>
                    <div>
                      <p className="text-[0.66rem] uppercase tracking-label text-ink-55">
                        {detail.label}
                      </p>
                      {detail.lines.map((line) => (
                        <p key={line} className="mt-1 text-[0.86rem] font-normal text-ink-80">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}

            <div className="border border-ink bg-ink p-5 text-cream">
              <p className="text-[0.66rem] uppercase tracking-label text-gold">
                For publishers &amp; stores
              </p>
              <p className="mt-2 text-[0.86rem] font-normal leading-relaxed text-cream/70">
                Interested in listing a whole catalogue? We can set up a seller account and
                import your titles.
              </p>
              <a href="mailto:sellers@kitabi.local" className="mt-3 inline-block text-[0.66rem] uppercase tracking-label text-gold hover:text-cream">
                sellers@kitabi.local
              </a>
            </div>
          </aside>
        </div>

        <div className="mt-14 grid gap-8 border-t border-ink-18 pt-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow-ed">Before you write</p>
            <h2 className="mt-3 font-display text-2xl">A few common answers</h2>
          </div>
          <div className="divide-y divide-ink-08 border-y border-ink-18">
            {[
              {
                q: 'Where is my order?',
                a: 'You can follow every order from your account page. If tracking has not updated in three days, write to us with the order number.',
              },
              {
                q: 'Can I return a book?',
                a: 'Yes. Print books can be returned within 14 days of delivery, as long as they are in the condition they arrived.',
              },
              {
                q: 'How do I become a seller?',
                a: 'Create an account, then open the seller dashboard and add your first listing. There is no application and no listing fee.',
              },
            ].map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.84rem] font-medium text-ink">
                  {item.q}
                  <span className="text-ink-55 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl text-[0.9rem] font-normal leading-relaxed text-ink-55">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
