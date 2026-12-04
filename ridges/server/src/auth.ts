import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { db } from './db.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me'
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production')
}

export type AuthedRequest = Request & { userId?: string }

export function signToken(userId: string, tokenVersion: number): string {
  return jwt.sign({ sub: userId, ver: tokenVersion }, JWT_SECRET, { expiresIn: '30d' })
}

const getVersion = db.prepare('SELECT token_version AS v FROM users WHERE id = ?')

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing authorization token' })
    return
  }
  try {
    const payload = jwt.verify(header.slice('Bearer '.length), JWT_SECRET) as { sub: string; ver?: number }
    const row = getVersion.get(payload.sub) as { v: number } | undefined
    // Deleted account, or a password reset since this token was issued.
    if (!row || (payload.ver ?? 0) !== row.v) {
      res.status(401).json({ error: 'Your session has ended. Please sign in again.' })
      return
    }
    req.userId = payload.sub
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}
