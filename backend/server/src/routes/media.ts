import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { requireAuth, AuthRequest } from '../middleware/auth'

const router = Router()

const uploadsDir = path.join(process.cwd(), 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
})
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } })

// POST /media/upload — local dev mock (no Supabase)
router.post('/upload', requireAuth, upload.single('file'), (req: AuthRequest, res) => {
  const file = req.file
  const { type, is_primary } = req.body

  if (!file) {
    res.status(400).json({ error: 'No file uploaded' })
    return
  }

  const url = `http://localhost:${process.env.PORT || 4000}/uploads/${file.filename}`
  const record = {
    id: `mock-${Date.now()}`,
    user_id: req.userId,
    type,
    url,
    is_primary: is_primary === 'true',
    created_at: new Date().toISOString(),
  }

  res.status(201).json(record)
})

// DELETE /media/:mediaId — no-op mock
router.delete('/:mediaId', requireAuth, (_req, res) => {
  res.json({ message: 'Media deleted' })
})

export default router
