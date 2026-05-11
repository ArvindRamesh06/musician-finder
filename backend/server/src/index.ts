import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import path from 'path'

import authRoutes from './routes/auth'
import profileRoutes from './routes/profile'
import mediaRoutes from './routes/media'
import discoverRoutes from './routes/discover'
import likeRoutes from './routes/likes'
import matchRoutes from './routes/matches'
import messageRoutes from './routes/messages'
import jamRoutes from './routes/jams'
import gigRoutes from './routes/gigs'
import eventRoutes from './routes/events'
import moderationRoutes from './routes/moderation'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }))
app.use(express.json())
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'musician-finder-api' })
})

// Routes
app.use('/auth', authRoutes)
app.use('/profile', profileRoutes)
app.use('/media', mediaRoutes)
app.use('/discover', discoverRoutes)
app.use('/', likeRoutes)
app.use('/matches', matchRoutes)
app.use('/messages', messageRoutes)
app.use('/jams', jamRoutes)
app.use('/gigs', gigRoutes)
app.use('/events', eventRoutes)
app.use('/', moderationRoutes)

app.listen(PORT, () => {
  console.log(`Musician Finder API running on http://localhost:${PORT}`)
})

export default app
