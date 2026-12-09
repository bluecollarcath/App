import 'dotenv/config'
import express, { type Request } from 'express'
import cors from 'cors'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { signToken, requireAuth, type AuthedRequest } from './auth.js'
import {
  applyRevenueCatEvent,
  deleteRevenueCatCustomer,
  getLocalSubscription,
  hasRenewingSubscription,
  verifyWebhookAuth,
  applyTransfer,
} from './revenuecat.js'
import { rateLimited } from './rateLimit.js'
import { sendMail } from './mailer.js'
import { emptyProgress, mergeProgress, parseProgress, type Progress } from './progress.js'
import { clearEntitlementCache, hasPremium } from './entitlement.js'
import { premiumLessons } from './content.js'
import { ownerStats, publicUser, requireOwner } from './owner.js'
import { serveApp } from './static.js'

const app = express()
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY)
app.use(cors())
app.use(express.json({ limit: '100kb' }))

const PORT = process.env.PORT ?? 8787
// Render sets RENDER_EXTERNAL_URL, so a Render deploy works without setting APP_URL by hand.
const APP_URL = (process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173').replace(/\/$/, '')
const RESET_TTL_MS = 60 * 60 * 1000 // 1 hour
const VERIFY_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

type UserRow = { id: string; email: string; passwordHash: string; tokenVersion: number; emailVerified: number }
const USER_COLS = 'id, email, password_hash AS passwordHash, token_version AS tokenVersion, email_verified AS emailVerified'
const findUserByEmail = db.prepare(`SELECT ${USER_COLS} FROM users WHERE email = ?`)
const findUserById = db.prepare(`SELECT ${USER_COLS} FROM users WHERE id = ?`)

const normEmail = (e: unknown) => (typeof e === 'string' ? e.trim().toLowerCase() : '')
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
const ip = (req: Request) => req.ip ?? 'unknown'

/** bcrypt only uses the first 72 bytes, so cap there rather than silently ignoring the rest. */
function passwordProblem(password: unknown): string | null {
  if (typeof password !== 'string' || password.length < 8) return 'Use a password of at least 8 characters.'
  if (Buffer.byteLength(password) > 72) return 'Use a password of at most 72 characters.'
  return null
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

// ───────────────────────────── Accounts

app.post('/api/auth/signup', async (req, res) => {
  const email = normEmail(req.body?.email)
  const problem = passwordProblem(req.body?.password)
  if (!email.includes('@') || problem) {
    res.status(400).json({ error: problem ?? 'Enter a valid email address.' })
    return
  }
  if (rateLimited(`signup:${ip(req)}`, 10, 60 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many attempts. Please try again later.' })
    return
  }
  // Same answer whether or not the email is already registered, so this can't be used to look up accounts.
  const taken = {
    ok: true as const,
    message: 'If that email is new, your account is ready. Sign in with the password you just chose.',
  }
  const existing = findUserByEmail.get(email) as UserRow | undefined
  if (existing) {
    await bcrypt.compare(req.body.password, existing.passwordHash)
    res.json(taken)
    return
  }
  const id = randomUUID()
  const passwordHash = await bcrypt.hash(req.body.password, 10)
  db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(id, email, passwordHash)
  res.json(taken)
})

app.post('/api/auth/login', async (req, res) => {
  const email = normEmail(req.body?.email)
  const password = req.body?.password
  if (!email || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' })
    return
  }
  if (rateLimited(`login:${ip(req)}:${email}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes or reset your password.' })
    return
  }
  const user = findUserByEmail.get(email) as UserRow | undefined
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    res.status(401).json({ error: 'Invalid email or password.' })
    return
  }
  res.json({ token: signToken(user.id, user.tokenVersion), user: publicUser(user) })
})

// Always answers the same way, so it can't be used to discover which emails have accounts.
app.post('/api/auth/forgot', async (req, res) => {
  const email = normEmail(req.body?.email)
  const ok = { ok: true, message: 'If an account exists for that email, a reset link is on its way.' }
  if (!email) {
    res.status(400).json({ error: 'Enter your email address.' })
    return
  }
  if (rateLimited(`forgot-ip:${ip(req)}`, 10, 15 * 60 * 1000) || rateLimited(`forgot:${email}`, 3, 60 * 60 * 1000)) {
    res.json(ok)
    return
  }
  const user = findUserByEmail.get(email) as UserRow | undefined
  if (user) {
    const token = randomBytes(32).toString('base64url')
    db.prepare('DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?').run(user.id, Date.now())
    db.prepare('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
      sha256(token),
      user.id,
      Date.now() + RESET_TTL_MS,
    )
    const link = `${APP_URL}/reset-password?token=${token}`
    try {
      await sendMail(
        user.email,
        'Reset your Ridges password',
        `Someone asked to reset the password for your Ridges account.\n\nReset it here (the link works for 1 hour):\n${link}\n\nIf this wasn't you, you can ignore this email; your password won't change.`,
        `<p>Someone asked to reset the password for your Ridges account.</p><p><a href="${link}">Reset your password</a> (the link works for 1 hour).</p><p>If this wasn't you, you can ignore this email; your password won't change.</p>`,
      )
    } catch (err) {
      console.error(err)
    }
  }
  res.json(ok)
})

app.post('/api/auth/reset', async (req, res) => {
  const token = req.body?.token
  const problem = passwordProblem(req.body?.password)
  if (typeof token !== 'string' || !token) {
    res.status(400).json({ error: 'This reset link is invalid.' })
    return
  }
  if (problem) {
    res.status(400).json({ error: problem })
    return
  }
  if (rateLimited(`reset:${ip(req)}`, 20, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many attempts. Please try again later.' })
    return
  }
  const row = db
    .prepare('SELECT user_id AS userId, expires_at AS expiresAt, used_at AS usedAt FROM password_resets WHERE token_hash = ?')
    .get(sha256(token)) as { userId: string; expiresAt: number; usedAt: number | null } | undefined
  if (!row || row.usedAt || row.expiresAt < Date.now()) {
    res.status(400).json({ error: 'This reset link has expired or was already used. Request a new one.' })
    return
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10)
  db.transaction(() => {
    // Bumping token_version signs out every other session. Using the emailed link also proves the inbox.
    db.prepare('UPDATE users SET password_hash = ?, token_version = token_version + 1, email_verified = 1 WHERE id = ?').run(
      passwordHash,
      row.userId,
    )
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(row.userId)
  })()
  const user = findUserById.get(row.userId) as UserRow
  res.json({ token: signToken(user.id, user.tokenVersion), user: publicUser(user) })
})

app.get('/api/me', requireAuth, (req: AuthedRequest, res) => {
  const user = findUserById.get(req.userId) as UserRow
  res.json({ user: publicUser(user), subscription: getLocalSubscription(req.userId!) })
})

// ───────────────────────────── Email verification (required to activate owner access)

app.post('/api/auth/verify-email/request', requireAuth, async (req: AuthedRequest, res) => {
  const user = findUserById.get(req.userId) as UserRow
  if (user.emailVerified) {
    res.json({ ok: true, alreadyVerified: true })
    return
  }
  if (rateLimited(`verify:${user.id}`, 3, 60 * 60 * 1000)) {
    res.status(429).json({ error: 'We’ve sent a few links already. Check your inbox (and spam), or try again in an hour.' })
    return
  }
  const token = randomBytes(32).toString('base64url')
  db.prepare('DELETE FROM email_verifications WHERE user_id = ? OR expires_at < ?').run(user.id, Date.now())
  db.prepare('INSERT INTO email_verifications (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    sha256(token),
    user.id,
    Date.now() + VERIFY_TTL_MS,
  )
  const link = `${APP_URL}/verify-email?token=${token}`
  try {
    await sendMail(
      user.email,
      'Verify your email for Ridges',
      `Confirm this is your email address (the link works for 24 hours):\n${link}\n\nIf you didn't ask for this, you can ignore it.`,
      `<p>Confirm this is your email address:</p><p><a href="${link}">Verify my email</a> (the link works for 24 hours).</p><p>If you didn't ask for this, you can ignore it.</p>`,
    )
  } catch (err) {
    console.error(err)
    res.status(502).json({ error: 'We couldn’t send the email. Please try again later.' })
    return
  }
  res.json({ ok: true })
})

app.post('/api/auth/verify-email', (req, res) => {
  const token = req.body?.token
  if (typeof token !== 'string' || !token || rateLimited(`verify-use:${ip(req)}`, 20, 15 * 60 * 1000)) {
    res.status(400).json({ error: 'This verification link is invalid.' })
    return
  }
  const row = db
    .prepare('SELECT user_id AS userId, expires_at AS expiresAt FROM email_verifications WHERE token_hash = ?')
    .get(sha256(token)) as { userId: string; expiresAt: number } | undefined
  if (!row || row.expiresAt < Date.now()) {
    res.status(400).json({ error: 'This verification link has expired or was already used. Request a new one.' })
    return
  }
  db.transaction(() => {
    db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(row.userId)
    db.prepare('DELETE FROM email_verifications WHERE user_id = ?').run(row.userId)
  })()
  res.json({ ok: true, user: publicUser(findUserById.get(row.userId) as UserRow) })
})

// ───────────────────────────── Owner

app.get('/api/owner/stats', requireAuth, requireOwner, (_req, res) => {
  res.set('Cache-Control', 'private, no-store')
  res.json(ownerStats())
})

app.delete('/api/account', requireAuth, async (req: AuthedRequest, res) => {
  const user = findUserById.get(req.userId) as UserRow
  if (typeof req.body?.password !== 'string' || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    res.status(401).json({ error: 'That password is incorrect.' })
    return
  }
  const renewing = await hasRenewingSubscription(user.id)
  if (renewing === null) {
    res.status(503).json({
      error:
        'We couldn’t confirm your subscription is cancelled, so the account was not deleted. Cancel it on the Premium page or in the store, then try again.',
    })
    return
  }
  if (renewing) {
    res.status(409).json({
      error: 'You still have a subscription that will renew. Cancel it first so you aren’t charged again, then delete your account.',
    })
    return
  }
  db.transaction(() => {
    db.prepare('DELETE FROM progress WHERE user_id = ?').run(user.id)
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(user.id)
    db.prepare('DELETE FROM email_verifications WHERE user_id = ?').run(user.id)
    db.prepare('DELETE FROM subscriptions WHERE user_id = ?').run(user.id)
    db.prepare('DELETE FROM users WHERE id = ?').run(user.id)
  })()
  await deleteRevenueCatCustomer(user.id)
  res.json({ deleted: true })
})

// ───────────────────────────── Progress sync

const readProgress = (userId: string): Progress => {
  const row = db.prepare('SELECT data FROM progress WHERE user_id = ?').get(userId) as { data: string } | undefined
  return (row && parseProgress(JSON.parse(row.data))) || emptyProgress
}
const writeProgress = db.prepare(`
  INSERT INTO progress (user_id, data, updated_at) VALUES (?, ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
`)

app.get('/api/progress', requireAuth, (req: AuthedRequest, res) => {
  res.json(readProgress(req.userId!))
})

// Merges the device's progress into the account's and returns the combined result.
app.put('/api/progress', requireAuth, (req: AuthedRequest, res) => {
  const incoming = parseProgress(req.body)
  if (!incoming) {
    res.status(400).json({ error: 'Invalid progress data' })
    return
  }
  const merged = db.transaction(() => {
    const m = mergeProgress(readProgress(req.userId!), incoming)
    writeProgress.run(req.userId, JSON.stringify(m))
    return m
  })()
  res.json(merged)
})

app.delete('/api/progress', requireAuth, (req: AuthedRequest, res) => {
  db.prepare('DELETE FROM progress WHERE user_id = ?').run(req.userId)
  res.json(emptyProgress)
})

// ───────────────────────────── Premium lessons

// Premium lesson text is never shipped in the app bundle; it's served here to subscribers only.
app.get('/api/lessons/:id', requireAuth, async (req: AuthedRequest, res) => {
  const body = premiumLessons[String(req.params.id)]
  if (!body) {
    res.status(404).json({ error: 'Lesson not found' })
    return
  }
  if (!(await hasPremium(req.userId!))) {
    res.status(403).json({ error: 'This lesson is part of Ridges Premium.' })
    return
  }
  res.set('Cache-Control', 'private, no-store')
  res.json(body)
})

// ───────────────────────────── RevenueCat

// RevenueCat calls this after every entitlement change (purchase, renewal,
// cancellation, expiration...). Configure the same URL + secret in the
// RevenueCat dashboard under Project Settings -> Integrations -> Webhooks.
app.post('/api/revenuecat/webhook', (req, res) => {
  if (!verifyWebhookAuth(req)) {
    res.status(401).json({ error: 'Invalid webhook signature' })
    return
  }
  const event = req.body?.event
  if (!event?.type) {
    res.status(400).json({ error: 'Malformed webhook payload' })
    return
  }
  // TRANSFER names both accounts. Everyone else uses app_user_id.
  if (event.type === 'TRANSFER') {
    try {
      const userExists = (id: string) => Boolean(findUserById.get(id))
      for (const userId of applyTransfer(event, userExists)) clearEntitlementCache(userId)
    } catch (err) {
      console.error('RevenueCat transfer could not be applied', err)
    }
    res.status(200).json({ received: true })
    return
  }
  const userIds: string[] = event.app_user_id ? [event.app_user_id] : []
  for (const userId of userIds) {
    // Ignore events for accounts that don't exist (deleted, anonymous or RevenueCat test events).
    if (typeof userId !== 'string' || !findUserById.get(userId)) continue
    try {
      applyRevenueCatEvent({ ...event, app_user_id: userId })
      clearEntitlementCache(userId)
    } catch (err) {
      // Still answer 200: the server re-checks RevenueCat directly when premium is needed.
      console.error('RevenueCat webhook event could not be applied', event.type, err)
    }
  }
  res.status(200).json({ received: true })
})

// Unknown API routes get JSON, never the app's HTML.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' })
})

// In production the same service serves the built app (../dist), so app and API share one address.
serveApp(app)

app.listen(PORT, () => {
  console.log(`Ridges API listening on :${PORT}`)
  const owners = (process.env.OWNER_EMAILS ?? '').split(',').filter((e) => e.trim())
  if (owners.length) {
    const missing = owners.filter((e) => !findUserByEmail.get(e.trim().toLowerCase()))
    console.log(`Owner accounts configured: ${owners.length}${missing.length ? ` (${missing.length} not signed up yet)` : ''}`)
  }
})
