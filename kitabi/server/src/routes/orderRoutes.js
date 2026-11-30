import { Router } from 'express'
import {
  createOrder,
  getOrder,
  listMyOrders,
  listSellerOrders,
} from '../controllers/ordersController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/', listMyOrders)
router.get('/sales', listSellerOrders)
router.get('/:id', getOrder)
router.post('/', createOrder)

export default router
