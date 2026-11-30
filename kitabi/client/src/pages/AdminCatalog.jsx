import { useCallback, useEffect, useState } from 'react'
import SiteHeader from '../components/layout/SiteHeader'
import Modal from '../components/ui/Modal'
import BookForm from '../components/catalog/BookForm'
import CategoryForm from '../components/catalog/CategoryForm'
import { createBook, deleteBook, listBooks, updateBook } from '../services/bookService'
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../services/categoryService'
import { extractError } from '../services/authService'

const CLOSED = { open: false, editing: null }

export default function AdminCatalog() {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookModal, setBookModal] = useState(CLOSED)
  const [categoryModal, setCategoryModal] = useState(CLOSED)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [bookData, categoryData] = await Promise.all([
        listBooks({ limit: 100, all: 1 }),
        listCategories(),
      ])
      setBooks(bookData.books)
      setCategories(categoryData)
    } catch (err) {
      setError(extractError(err, 'Unable to load admin data.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleBookSubmit = async (payload) => {
    if (bookModal.editing) {
      await updateBook(bookModal.editing.id, payload)
    } else {
      await createBook(payload)
    }
    setBookModal(CLOSED)
    await load()
  }

  const handleCategorySubmit = async (payload) => {
    if (categoryModal.editing) {
      await updateCategory(categoryModal.editing.id, payload)
    } else {
      await createCategory(payload)
    }
    setCategoryModal(CLOSED)
    await load()
  }

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return
    try {
      await deleteBook(book.id)
      await load()
    } catch (err) {
      setError(extractError(err, 'Unable to delete the book.'))
    }
  }

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete the "${category.name}" category?`)) return
    try {
      await deleteCategory(category.id)
      await load()
    } catch (err) {
      setError(extractError(err, 'Unable to delete the category.'))
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="admin">
        <p className="eyebrow">Administration</p>
        <h1 className="dash__title">Manage the catalog</h1>
        <p className="sub">Add categories and books, or update the existing catalog.</p>

        {error && <div className="form__error">{error}</div>}

        <section className="admin__section">
          <div className="admin__head">
            <div>
              <p className="eyebrow">Books</p>
              <h2 className="detail__section-title">Catalog titles</h2>
            </div>
            <button
              type="button"
              className="btn btn--inline"
              onClick={() => setBookModal({ open: true, editing: null })}
            >
              Add book
            </button>
          </div>

          {loading ? (
            <div className="catalog__status">Loading</div>
          ) : books.length === 0 ? (
            <div className="dash__empty">
              <p>No books yet.</p>
            </div>
          ) : (
            <div className="admin-list">
              {books.map((book) => (
                <div key={book.id} className="admin-row">
                  <div>
                    <p className="admin-row__title">{book.title}</p>
                    <p className="admin-row__sub">
                      {book.author || 'Unknown author'}
                      {book.category ? ` · ${book.category.name}` : ''}
                    </p>
                  </div>
                  <div className="admin-row__actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setBookModal({ open: true, editing: book })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => handleDeleteBook(book)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin__section">
          <div className="admin__head">
            <div>
              <p className="eyebrow">Categories</p>
              <h2 className="detail__section-title">Browse groups</h2>
            </div>
            <button
              type="button"
              className="btn btn--inline"
              onClick={() => setCategoryModal({ open: true, editing: null })}
            >
              Add category
            </button>
          </div>

          {loading ? (
            <div className="catalog__status">Loading</div>
          ) : categories.length === 0 ? (
            <div className="dash__empty">
              <p>No categories yet.</p>
            </div>
          ) : (
            <div className="admin-list">
              {categories.map((category) => (
                <div key={category.id} className="admin-row">
                  <div>
                    <p className="admin-row__title">{category.name}</p>
                    <p className="admin-row__sub">
                      /{category.slug}
                      {typeof category.bookCount === 'number'
                        ? ` · ${category.bookCount} book(s)`
                        : ''}
                    </p>
                  </div>
                  <div className="admin-row__actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setCategoryModal({ open: true, editing: category })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--danger"
                      onClick={() => handleDeleteCategory(category)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Modal
        open={bookModal.open}
        title={bookModal.editing ? 'Edit book' : 'Add book'}
        onClose={() => setBookModal(CLOSED)}
      >
        <BookForm
          initial={bookModal.editing}
          categories={categories}
          onSubmit={handleBookSubmit}
          onCancel={() => setBookModal(CLOSED)}
        />
      </Modal>

      <Modal
        open={categoryModal.open}
        title={categoryModal.editing ? 'Edit category' : 'Add category'}
        onClose={() => setCategoryModal(CLOSED)}
      >
        <CategoryForm
          initial={categoryModal.editing}
          onSubmit={handleCategorySubmit}
          onCancel={() => setCategoryModal(CLOSED)}
        />
      </Modal>
    </>
  )
}
