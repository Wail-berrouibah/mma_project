import { Router } from 'express'
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  me,
  register,
  resendVerification,
  resetPassword,
  updateProfile,
  verifyEmail,
} from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'
import {
  credentialLimiter,
  recoveryLimiter,
} from '../middleware/rateLimit.js'

const router = Router()

router.post('/register', credentialLimiter, register)
router.post('/login', credentialLimiter, login)
router.post('/logout', requireAuth, logout)
router.get('/me', requireAuth, me)

router.patch('/me', requireAuth, updateProfile)
router.put('/password', requireAuth, credentialLimiter, changePassword)

router.post('/forgot-password', recoveryLimiter, forgotPassword)
router.post('/reset-password', recoveryLimiter, resetPassword)
router.post('/verify-email', recoveryLimiter, verifyEmail)
router.post('/resend-verification', requireAuth, recoveryLimiter, resendVerification)

export default router
