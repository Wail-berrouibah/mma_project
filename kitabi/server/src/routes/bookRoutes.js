import { Router } from 'express'
import {
  createBook,
  deleteBook,
  getBook,
  listBooks,
  updateBook,
} from '../controllers/booksController.js'
import { createReview, listBookReviews } from '../controllers/reviewsController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', listBooks)
router.get('/:id', getBook)
router.post('/', requireAuth, requireAdmin, createBook)
router.put('/:id', requireAuth, requireAdmin, updateBook)
router.delete('/:id', requireAuth, requireAdmin, deleteBook)

router.get('/:bookId/reviews', listBookReviews)
router.post('/:bookId/reviews', requireAuth, createReview)

export default router
