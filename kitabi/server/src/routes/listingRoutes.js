import { Router } from 'express'
import {
  createListing,
  deleteListing,
  getListing,
  listListings,
  listMyListings,
  updateListing,
} from '../controllers/listingsController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', listListings)
router.get('/mine', requireAuth, listMyListings)
router.get('/:id', getListing)
router.post('/', requireAuth, createListing)
router.put('/:id', requireAuth, updateListing)
router.delete('/:id', requireAuth, deleteListing)

export default router
