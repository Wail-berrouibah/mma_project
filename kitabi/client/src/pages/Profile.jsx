import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Package, Store, User } from 'lucide-react'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import { Button, ButtonLink } from '../components/common/Button'
import Modal from '../components/ui/Modal'
import { useAuth } from '../context/AuthContext'
import { extractError } from '../services/authService'
import { listMyListings } from '../services/listingService'
import { listOrders } from '../services/orderService'
import { formatDate, formatPrice } from '../lib/utils'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

export default function Profile() {
  const { user, updateProfile, changePassword, resendVerification } = useAuth()
  const [orders, setOrders] = useState([])
  const [activeListings, setActiveListings] = useState(0)

  useEffect(() => {
    let active = true

    Promise.all([listOrders(), listMyListings({ limit: 200 })])
      .then(([orderData, listingData]) => {
        if (!active) return
        setOrders(orderData)
        setActiveListings(
          listingData.filter((listing) => listing.status === 'active').length,
        )
      })
      .catch(() => {
        /* the dashboard can retry when the network recovers */
      })

    return () => {
      active = false
    }
  }, [user?.id])

  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', email: '' })
  const [editError, setEditError] = useState('')
  const [editNotice, setEditNotice] = useState('')
  const [editSaving, setEditSaving] = useState(false)

  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  const [verifyNotice, setVerifyNotice] = useState('')
  const [verifySending, setVerifySending] = useState(false)

  const openEdit = () => {
    setEditForm({ name: user?.name || '', email: user?.email || '' })
    setEditError('')
    setEditNotice('')
    setEditOpen(true)
  }

  const openPassword = () => {
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordError('')
    setPasswordNotice('')
    setPasswordOpen(true)
  }

  const submitProfile = async (event) => {
    event.preventDefault()
    setEditError('')

    if (!editForm.name.trim()) {
      setEditError('Name is required.')
      return
    }
    if (!EMAIL_PATTERN.test(editForm.email.trim())) {
      setEditError('Enter a valid email address.')
      return
    }

    setEditSaving(true)
    try {
      const data = await updateProfile({
        name: editForm.name.trim(),
        email: editForm.email.trim(),
      })
      setEditOpen(false)
      setEditNotice(
        data?.verificationSent
          ? 'Profile updated. Check your inbox to verify your new email address.'
          : 'Profile updated.',
      )
    } catch (error) {
      setEditError(extractError(error, 'Unable to update your profile.'))
    } finally {
      setEditSaving(false)
    }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    setPasswordError('')

    if (!passwordForm.currentPassword) {
      setPasswordError('Enter your current password.')
      return
    }
    if (passwordForm.newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setPasswordSaving(true)
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordOpen(false)
      setPasswordNotice('Password updated. Any other sessions have been signed out.')
    } catch (error) {
      setPasswordError(extractError(error, 'Unable to change your password.'))
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleResendVerification = async () => {
    setVerifySending(true)
    setVerifyNotice('')
    try {
      const data = await resendVerification()
      setVerifyNotice(data?.message || 'Verification email sent.')
    } catch (error) {
      setVerifyNotice(extractError(error, 'Could not send the email. Please try again.'))
    } finally {
      setVerifySending(false)
    }
  }

  const stats = [
    { label: 'Orders', value: orders.length, icon: Package },
    { label: 'Active listings', value: activeListings, icon: Store },
    {
      label: 'Member since',
      value: user?.createdAt ? new Date(user.createdAt).getFullYear() : new Date().getFullYear(),
      icon: User,
    },
  ]

  const initial = (user?.name || 'K').trim().charAt(0).toUpperCase()

  return (
    <div className="container-editorial py-12 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-ink-18 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center border border-ink-18 bg-cream-soft font-display text-3xl text-ink">
            {initial}
          </span>
          <div>
            <p className="eyebrow-ed">Your account</p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] leading-none">
              {user?.name || 'The Reading Room'}
            </h1>
            <p className="mt-2 text-sm font-normal text-ink-55">{user?.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="outline">{user?.role === 'admin' ? 'Administrator' : 'Reader'}</Badge>
          {user?.role === 'admin' && (
            <ButtonLink to="/admin" variant="outline" size="sm">
              Admin catalog
            </ButtonLink>
          )}
          <ButtonLink to="/seller" size="sm">
            Seller dashboard
          </ButtonLink>
        </div>
      </div>

      {(editNotice || passwordNotice) && (
        <div className="mt-6 space-y-2">
          {editNotice && (
            <p className="border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-ink">
              {editNotice}
            </p>
          )}
          {passwordNotice && (
            <p className="border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-ink">
              {passwordNotice}
            </p>
          )}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="border border-ink-18 bg-cream-soft p-5">
              <div className="flex items-center justify-between">
                <p className="text-[0.66rem] uppercase tracking-label text-ink-55">{stat.label}</p>
                <Icon size={15} strokeWidth={1.4} className="text-gold" />
              </div>
              <p className="numeric-ed mt-3 text-3xl leading-none">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
        <section>
          <div className="flex items-end justify-between gap-4 border-b border-ink-18 pb-4">
            <div>
              <p className="eyebrow-ed">Order history</p>
              <h2 className="mt-2 font-display text-2xl">Recent orders</h2>
            </div>
            <Link to="/books" className="link-ed">
              Browse books
              <ArrowRight size={13} strokeWidth={1.6} />
            </Link>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              className="mt-6"
              icon={Package}
              eyebrow="No orders yet"
              title="Your first book is waiting"
              description="Orders you place will be kept here, with their delivery status and receipts."
              action={<ButtonLink to="/books">Find a book</ButtonLink>}
            />
          ) : (
            <ul className="mt-4 divide-y divide-ink-08 border-y border-ink-18">
              {orders.map((order) => (
                <li key={order.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="numeric-ed text-[0.7rem] font-medium tracking-wide text-ink">
                        {order.reference || order.id}
                      </span>
                      <Badge tone="gold">{order.status}</Badge>
                    </div>
                    <p className="mt-1 text-[0.66rem] uppercase tracking-label text-ink-55">
                      <span className="numeric-ed">{formatDate(order.createdAt)}</span> &middot;{' '}
                      <span className="numeric-ed">{order.items?.length || 0}</span> item
                      {order.items?.length === 1 ? '' : 's'}
                    </p>
                    <p className="mt-1 text-[0.8rem] font-normal text-ink-80">
                      {order.items?.map((item) => item.title).join(', ')}
                    </p>
                  </div>
                  <span className="numeric-ed text-xl leading-none">{formatPrice(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-4">
          <div className="border border-ink-18 bg-cream-soft p-5">
            <p className="text-[0.66rem] uppercase tracking-label text-ink-55">Account details</p>
            <dl className="mt-4 space-y-3 text-sm font-normal">
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-55">Name</dt>
                <dd className="text-right text-ink-80">{user?.name || '\u2014'}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-55">Email</dt>
                <dd className="break-all text-right text-ink-80">{user?.email || '\u2014'}</dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-55">Member since</dt>
                <dd className="text-right text-ink-80">
                  {user?.createdAt ? (
                    <span className="numeric-ed">{formatDate(user.createdAt)}</span>
                  ) : (
                    '\u2014'
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-55">Email status</dt>
                <dd className="text-right">
                  {user?.emailVerified ? (
                    <span className="text-ink-80">Verified</span>
                  ) : (
                    <span className="text-rust">Not verified</span>
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-4">
                <dt className="text-ink-55">Role</dt>
                <dd className="text-right text-ink-80">
                  {user?.role === 'admin' ? 'Administrator' : 'Reader'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-ink-08 pt-4">
              <Button type="button" variant="outline" size="sm" onClick={openEdit}>
                Edit profile
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={openPassword}>
                Change password
              </Button>
            </div>

            {!user?.emailVerified && (
              <div className="mt-3 border-t border-ink-08 pt-3">
                {verifyNotice && (
                  <p className="mb-2 text-[0.75rem] text-ink-55">{verifyNotice}</p>
                )}
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={verifySending}
                  className="link-ed disabled:opacity-50"
                >
                  {verifySending ? 'Sending…' : 'Resend verification email'}
                </button>
              </div>
            )}
          </div>

          <div className="border border-ink bg-ink p-5 text-cream">
            <BookOpen size={18} strokeWidth={1.4} className="text-gold" />
            <p className="mt-3 font-display text-xl leading-tight">Books to pass on?</p>
            <p className="mt-2 text-[0.8rem] font-normal leading-relaxed text-cream/65">
              List a title in a few quiet minutes, or offer it for exchange.
            </p>
            <ButtonLink to="/seller/listings/new" variant="light" size="sm" className="mt-4">
              New listing
            </ButtonLink>
          </div>
        </aside>
      </div>

      <Modal open={editOpen} title="Edit profile" onClose={() => setEditOpen(false)}>
        <form onSubmit={submitProfile} className="space-y-4" noValidate>
          {editError && <p className="form__error">{editError}</p>}

          <div>
            <label htmlFor="profile-name" className="label-ed">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              autoComplete="name"
              className="field-ed"
              value={editForm.name}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
          </div>

          <div>
            <label htmlFor="profile-email" className="label-ed">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              autoComplete="email"
              className="field-ed"
              value={editForm.email}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, email: event.target.value }))
              }
            />
            <p className="mt-2 text-[0.75rem] leading-relaxed text-ink-55">
              Changing your email will require re-verification.
            </p>
          </div>

          <div className="modal__actions">
            <Button type="button" variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={editSaving}>
              {editSaving ? 'Saving' : 'Save changes'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={passwordOpen} title="Change password" onClose={() => setPasswordOpen(false)}>
        <form onSubmit={submitPassword} className="space-y-4" noValidate>
          {passwordError && <p className="form__error">{passwordError}</p>}

          <div>
            <label htmlFor="current-password" className="label-ed">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              className="field-ed"
              value={passwordForm.currentPassword}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, currentPassword: event.target.value }))
              }
            />
          </div>

          <div>
            <label htmlFor="new-password" className="label-ed">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              className="field-ed"
              value={passwordForm.newPassword}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, newPassword: event.target.value }))
              }
            />
          </div>

          <div>
            <label htmlFor="confirm-new-password" className="label-ed">
              Confirm new password
            </label>
            <input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              className="field-ed"
              value={passwordForm.confirmPassword}
              onChange={(event) =>
                setPasswordForm((prev) => ({ ...prev, confirmPassword: event.target.value }))
              }
            />
          </div>

          <div className="modal__actions">
            <Button type="button" variant="ghost" onClick={() => setPasswordOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={passwordSaving}>
              {passwordSaving ? 'Saving' : 'Update password'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
