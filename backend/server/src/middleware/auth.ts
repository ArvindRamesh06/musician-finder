import { Request, Response, NextFunction } from 'express'
import { supabaseAdmin } from '../lib/supabase'

export interface AuthRequest extends Request {
  userId?: string
  userJwt?: string
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization header' })
    return
  }

  const jwt = authHeader.slice(7)

  // Dev bypass: skip Supabase validation for mock token
  if (process.env.NODE_ENV !== 'production' && jwt === 'mock_access_token') {
    req.userId = 'mock_user'
    req.userJwt = jwt
    next()
    return
  }

  const { data, error } = await supabaseAdmin.auth.getUser(jwt)

  if (error || !data.user) {
    res.status(401).json({ error: 'Invalid or expired token' })
    return
  }

  req.userId = data.user.id
  req.userJwt = jwt
  next()
}
