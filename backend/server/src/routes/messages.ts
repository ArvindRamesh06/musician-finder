import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

const threads: Record<string, unknown[]> = {}

router.get('/:matchId', requireAuth, (req, res) => {
  res.json(threads[req.params.matchId] ?? [])
})

router.post('/:matchId', requireAuth, (req: AuthRequest, res) => {
  const { matchId } = req.params
  const msg = {
    id: `mock-${Date.now()}`, match_id: matchId,
    sender_id: req.userId, content: req.body.content,
    type: req.body.type ?? 'text', created_at: new Date().toISOString(),
  }
  threads[matchId] = [...(threads[matchId] ?? []), msg]
  res.status(201).json(msg)
})

export default router
