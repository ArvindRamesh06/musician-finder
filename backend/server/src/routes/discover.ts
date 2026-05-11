import { Router } from 'express'
import { requireAuth } from '../middleware/auth'

const router = Router()

const MOCK_PROFILES = [
  {
    id: '1', user_id: 'u1', instrument: 'Guitar', skill_level: 'advanced',
    genres: ['Rock', 'Blues'], looking_for: ['Drummer', 'Bassist'], bio: 'Looking to jam on weekends.',
    availability: ['weekends'], is_available_for_session: true,
    users: { id: 'u1', name: 'Jamie Lee', age: 28, city: 'Austin', neighborhood: 'East Austin', is_verified: true, is_premium: false },
    media: [{ url: 'https://i.pravatar.cc/300?img=1', type: 'photo', is_primary: true }],
  },
  {
    id: '2', user_id: 'u2', instrument: 'Drums', skill_level: 'intermediate',
    genres: ['Jazz', 'Funk'], looking_for: ['Guitarist', 'Keyboardist'], bio: 'Drummer with 5 years experience.',
    availability: ['evenings'], is_available_for_session: false,
    users: { id: 'u2', name: 'Sam Rivera', age: 32, city: 'Austin', neighborhood: 'South Congress', is_verified: false, is_premium: true },
    media: [{ url: 'https://i.pravatar.cc/300?img=2', type: 'photo', is_primary: true }],
  },
  {
    id: '3', user_id: 'u3', instrument: 'Bass', skill_level: 'beginner',
    genres: ['Pop', 'R&B'], looking_for: ['Vocalist', 'Guitarist'], bio: 'Just started playing bass, eager to learn.',
    availability: ['weekends', 'evenings'], is_available_for_session: true,
    users: { id: 'u3', name: 'Alex Kim', age: 24, city: 'Austin', neighborhood: 'Downtown', is_verified: true, is_premium: false },
    media: [{ url: 'https://i.pravatar.cc/300?img=3', type: 'photo', is_primary: true }],
  },
]

router.get('/', requireAuth, (req, res) => {
  const { page = '1', limit = '20' } = req.query
  const offset = (parseInt(page as string) - 1) * parseInt(limit as string)
  const profiles = MOCK_PROFILES.slice(offset, offset + parseInt(limit as string))
  res.json({ profiles, page: parseInt(page as string) })
})

export default router
