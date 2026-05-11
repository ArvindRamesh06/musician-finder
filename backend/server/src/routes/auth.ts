import { Router } from 'express'

const router = Router()

// Mock OTP — always succeeds, any code works
router.post('/send-otp', (req, res) => {
  if (!req.body.phone) { res.status(400).json({ error: 'phone is required' }); return }
  res.json({ message: 'OTP sent' })
})

router.post('/verify-otp', (req, res) => {
  const { phone, token } = req.body
  if (!phone || !token) { res.status(400).json({ error: 'phone and token are required' }); return }
  res.json({
    access_token: 'mock_access_token',
    refresh_token: 'mock_refresh_token',
    user: { id: 'mock_user', phone },
    profile_completed: false,
  })
})

export default router
