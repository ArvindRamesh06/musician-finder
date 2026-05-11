import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.post('/like', requireAuth, (req: AuthRequest, res) => {
  res.json({ liked: true, match: null })
})

router.post('/pass', requireAuth, (_req, res) => {
  res.json({ passed: true })
})

export default router
