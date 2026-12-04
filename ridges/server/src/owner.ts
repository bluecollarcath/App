import type { Response, NextFunction } from 'express'
import { db } from './db.js'
import type { AuthedRequest } from './auth.js'

/**
 * App owners get every Premium feature without a subscription, plus the owner dashboard.
 * Set OWNER_EMAILS (comma-separated) on the server. Owner access only activates once that
 * account has proven it controls the inbox, so nobody can claim it by signing up first.
 */
const OWNER_EMAILS = new Set(
  (process.env.OWNER_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
)

export type Role = 'owner' | 'member'
type UserLike = { id: string; email: string; emailVerified: number | boolean }

export const isOwnerEmail = (email: string) => OWNER_EMAILS.has(email.toLowerCase())
export const roleOf = (u: UserLike): Role => (isOwnerEmail(u.email) && Boolean(u.emailVerified) ? 'owner' : 'member')

/** The user object the API returns to the app. */
export function publicUser(u: UserLike) {
  const role = roleOf(u)
  return {
    id: u.id,
    email: u.email,
    emailVerified: Boolean(u.emailVerified),
    role,
    /** Listed as an owner but hasn't verified the email yet. */
    ownerPending: role !== 'owner' && isOwnerEmail(u.email),
  }
}

const getUser = db.prepare('SELECT id, email, email_verified AS emailVerified FROM users WHERE id = ?')

export function isOwner(userId: string) {
  const u = getUser.get(userId) as UserLike | undefined
  return Boolean(u && roleOf(u) === 'owner')
}

export function requireOwner(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.userId || !isOwner(req.userId)) {
    res.status(403).json({ error: 'Owner access only.' })
    return
  }
  next()
}

/** Aggregate numbers for the owner dashboard. No individual users' data. */
export function ownerStats() {
  const count = (sql: string, ...args: unknown[]) => (db.prepare(sql).get(...args) as { n: number }).n
  const progressRows = db.prepare('SELECT data FROM progress').all() as { data: string }[]
  const lessonCounts = new Map<string, number>()
  const stages: Record<string, number> = { '1': 0, '2': 0, '3': 0 }
  let lessonsCompleted = 0
  for (const row of progressRows) {
    try {
      const p = JSON.parse(row.data) as { lessons: Record<string, unknown>; readiness: { stage: number } | null }
      for (const id of Object.keys(p.lessons ?? {})) {
        lessonCounts.set(id, (lessonCounts.get(id) ?? 0) + 1)
        lessonsCompleted++
      }
      if (p.readiness) stages[String(p.readiness.stage)] = (stages[String(p.readiness.stage)] ?? 0) + 1
    } catch {
      // skip unreadable rows
    }
  }
  return {
    accounts: count('SELECT COUNT(*) AS n FROM users'),
    signups7d: count("SELECT COUNT(*) AS n FROM users WHERE created_at >= datetime('now', '-7 days')"),
    signups30d: count("SELECT COUNT(*) AS n FROM users WHERE created_at >= datetime('now', '-30 days')"),
    premium: count(
      "SELECT COUNT(*) AS n FROM subscriptions WHERE premium = 1 AND (expires_at IS NULL OR expires_at > strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))",
    ),
    syncedLearners: progressRows.length,
    lessonsCompleted,
    readinessStages: stages,
    topLessons: [...lessonCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, completions]) => ({ id, completions })),
  }
}
