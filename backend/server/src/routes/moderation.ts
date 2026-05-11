import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.post('/report/:userId', requireAuth, (req: AuthRequest, res) => {
  if (req.userId === req.params.userId) { res.status(400).json({ error: 'Cannot report yourself' }); return }
  res.json({ message: 'Report received. Our team will review it.' })
})

router.post('/block/:userId', requireAuth, (req: AuthRequest, res) => {
  if (req.userId === req.params.userId) { res.status(400).json({ error: 'Cannot block yourself' }); return }
  res.json({ message: 'User blocked' })
})

export default router
