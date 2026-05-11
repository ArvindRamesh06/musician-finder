import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

router.post('/schedule', requireAuth, (req: AuthRequest, res) => {
  const { match_id, scheduled_at, location } = req.body
  if (!match_id || !scheduled_at || !location) {
    res.status(400).json({ error: 'match_id, scheduled_at, and location are required' }); return
  }
  res.status(201).json({
    id: `jam-${Date.now()}`, match_id, scheduled_at, location,
    user1_confirmed: true, user2_confirmed: false, created_at: new Date().toISOString(),
  })
})

router.post('/confirm', requireAuth, (_req, res) => {
  res.json({ jam: { user1_confirmed: true, user2_confirmed: true }, both_confirmed: true })
})

export default router
