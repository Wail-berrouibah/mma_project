import { useState } from 'react'
import { extractError } from '../../services/authService'

export default function BookForm({ initial, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({
    title: initial?.title || '',
    author: initial?.author || '',
    isbn: initial?.isbn || '',
    description: initial?.description || '',
    coverUrl: initial?.coverUrl || '',
    categoryId: initial?.category?.id ? String(initial.category.id) : '',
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

    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    if (!form.categoryId) {
      setError('Choose a category.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        description: form.description.trim(),
        coverUrl: form.coverUrl.trim(),
        categoryId: Number(form.categoryId),
      })
    } catch (err) {
      setError(extractError(err, 'Unable to save the book.'))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <div className="form__error">{error}</div>}

      <div className="field">
        <label className="field__label" htmlFor="book-title">
          Title
        </label>
        <div className="field__control">
          <input
            id="book-title"
            name="title"
            type="text"
            placeholder="Book title"
            value={form.title}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="book-category">
          Category
        </label>
        <div className="field__control">
          <select
            id="book-category"
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="book-author">
          Author
        </label>
        <div className="field__control">
          <input
            id="book-author"
            name="author"
            type="text"
            placeholder="Author name"
            value={form.author}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="book-isbn">
          ISBN
        </label>
        <div className="field__control">
          <input
            id="book-isbn"
            name="isbn"
            type="text"
            placeholder="978..."
            value={form.isbn}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="book-cover">
          Cover image URL
        </label>
        <div className="field__control">
          <input
            id="book-cover"
            name="coverUrl"
            type="url"
            placeholder="https://..."
            value={form.coverUrl}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="book-description">
          Description
        </label>
        <div className="field__control field__control--block">
          <textarea
            id="book-description"
            name="description"
            rows={4}
            placeholder="A short description of the book"
            value={form.description}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="modal__actions">
        <button type="button" className="ghost-btn" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--inline" disabled={submitting}>
          {submitting ? 'Saving' : initial ? 'Save changes' : 'Add book'}
        </button>
      </div>
    </form>
  )
}
