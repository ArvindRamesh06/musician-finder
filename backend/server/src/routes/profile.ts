import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

const profiles: Record<string, unknown> = {}

router.get('/:userId', (req, res) => {
  const { userId } = req.params
  res.json(profiles[userId] ?? { user_id: userId, name: 'Mock User', media: [], social_links: [] })
})

router.post('/create', requireAuth, (req: AuthRequest, res) => {
  const userId = req.userId!
  const profile = { user_id: userId, ...req.body, created_at: new Date().toISOString() }
  profiles[userId] = profile
  res.status(201).json(profile)
})

router.put('/update', requireAuth, (req: AuthRequest, res) => {
  const userId = req.userId!
  profiles[userId] = { ...(profiles[userId] as object ?? {}), ...req.body }
  res.json(profiles[userId])
})

router.post('/social-links', requireAuth, (req: AuthRequest, res) => {
  const { links } = req.body
  const saved = (links || []).map((l: { platform: string; url: string }) => ({
    id: `mock-${Date.now()}`, user_id: req.userId, ...l,
  }))
  res.status(201).json(saved)
})

export default router
