import { useState } from 'react'
import { extractError } from '../../services/authService'

export default function CategoryForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: initial?.name || '',
    slug: initial?.slug || '',
  }))
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.name.trim()) {
      setError('Name is required.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
      })
    } catch (err) {
      setError(extractError(err, 'Unable to save the category.'))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <div className="form__error">{error}</div>}

      <div className="field">
        <label className="field__label" htmlFor="category-name">
          Name
        </label>
        <div className="field__control">
          <input
            id="category-name"
            name="name"
            type="text"
            placeholder="Category name"
            value={form.name}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="category-slug">
          Slug (optional)
        </label>
        <div className="field__control">
          <input
            id="category-slug"
            name="slug"
            type="text"
            placeholder="auto-generated from the name"
            value={form.slug}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="modal__actions">
        <button type="button" className="ghost-btn" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--inline" disabled={submitting}>
          {submitting ? 'Saving' : initial ? 'Save changes' : 'Add category'}
        </button>
      </div>
    </form>
  )
}
