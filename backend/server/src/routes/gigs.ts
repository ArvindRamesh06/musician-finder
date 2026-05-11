import { Router } from 'express'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

const gigs: unknown[] = [
  {
    id: 'g1', title: 'Need a drummer for Friday night gig', instrument_needed: 'Drums',
    genre: 'Rock', location: 'The Parish', city: 'Austin', pay_type: 'paid',
    description: 'Looking for an experienced drummer for a 2-hour set.', is_urgent: true,
    posted_by: 'u1', poster: { id: 'u1', name: 'Jamie Lee' }, created_at: new Date().toISOString(),
  },
  {
    id: 'g2', title: 'Jazz quartet needs bassist', instrument_needed: 'Bass',
    genre: 'Jazz', location: 'Elephant Room', city: 'Austin', pay_type: 'door_split',
    description: 'Weekly jazz night, must know standards.', is_urgent: false,
    posted_by: 'u2', poster: { id: 'u2', name: 'Sam Rivera' }, created_at: new Date().toISOString(),
  },
]

router.get('/', requireAuth, (_req, res) => {
  res.json(gigs)
})

router.post('/create', requireAuth, (req: AuthRequest, res) => {
  const gig = { id: `g-${Date.now()}`, posted_by: req.userId, ...req.body, created_at: new Date().toISOString() }
  gigs.unshift(gig)
  res.status(201).json(gig)
})

router.post('/apply/:gigId', requireAuth, (req, res) => {
  res.json({ message: 'Application recorded', gig_id: req.params.gigId })
})

export default router
