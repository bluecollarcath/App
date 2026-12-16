import 'dotenv/config'
import express, { type Response } from 'express'
import cors from 'cors'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { signToken, requireAuth, isOwnerEmail, type AuthedRequest } from './auth.js'
import { COST, PLANS, isPlanId, isTerm, type Plan, type PlanId, type Term } from './plans.js'
import { argueBack, examineBelief, examinerConfigured, ExaminerUnavailable, type Examination } from './examine.js'
import { SAMPLES } from './samples.js'
import {
  BILLING_MODE,
  eventUserIds,
  fetchActiveSubscription,
  revenueCatConfigured,
  subscriptionFromEvent,
  verifyWebhookAuth,
  type ActiveSubscription,
  type RevenueCatEvent,
} from './billing.js'

const app = express()
app.use(cors())
app.use(express.json({ limit: '100kb' }))

const PORT = process.env.PORT ?? 8788
// BILLING_MODE=preview lets anyone pick a plan without paying (demos, development).
// BILLING_MODE=live takes paid plans only from RevenueCat (see billing.ts and the README).
const MAX_BELIEF_LENGTH = 280

// ---------- users & entitlements ----------

type UserRow = {
  id: string
  email: string
  name: string
  password_hash: string
  plan: PlanId
  term: Term
  credits: number
  last_grant_at: string | null
  plan_expires_at: string | null
  plan_source: 'none' | 'preview' | 'revenuecat'
  created_at: string
}

type Entitlements = Omit<Plan, 'id' | 'name' | 'monthlyCents' | 'yearlyCents' | 'perks' | 'credits' | 'recurring'> & {
  beliefCost: number
  examCost: number
  argueCost: number
}

function entitlements(user: UserRow): Entitlements {
  const plan = PLANS[user.plan]
  if (isOwnerEmail(user.email)) {
    return {
      beliefCost: 0,
      examCost: 0,
      argueCost: 0,
      reExamCost: 0,
      rollover: true,
      canFile: true,
      keepsHistory: true,
      canExport: true,
    }
  }
  return {
    beliefCost: COST.belief,
    examCost: COST.examination,
    argueCost: COST.argument,
    reExamCost: plan.reExamCost,
    rollover: plan.rollover,
    canFile: plan.canFile,
    keepsHistory: plan.keepsHistory,
    canExport: plan.canExport,
  }
}

function addMonth(iso: string): Date {
  const d = new Date(iso)
  d.setUTCMonth(d.getUTCMonth() + 1)
  return d
}

const insertLedger = db.prepare('INSERT INTO ledger (user_id, delta, reason) VALUES (?, ?, ?)')

/** Paid plans receive credits each month. Chambers adds to the balance; the others reset to the allowance. */
function applyMonthlyGrants(user: UserRow): UserRow {
  const plan = PLANS[user.plan]
  if (!plan.recurring || !user.last_grant_at) return user
  let { credits, last_grant_at: lastGrant } = user
  const now = new Date()
  let granted = false
  while (addMonth(lastGrant!) <= now) {
    lastGrant = addMonth(lastGrant!).toISOString()
    const next = plan.rollover ? credits + plan.credits : plan.credits
    insertLedger.run(user.id, next - credits, `${plan.name} monthly credits`)
    credits = next
    granted = true
  }
  if (!granted) return user
  db.prepare('UPDATE users SET credits = ?, last_grant_at = ? WHERE id = ?').run(credits, lastGrant, user.id)
  return { ...user, credits, last_grant_at: lastGrant }
}

// A missed renewal webhook should not cut anyone off at once; allow a day of grace.
const LAPSE_GRACE_MS = 24 * 60 * 60 * 1000

function loadUser(id: string): UserRow | undefined {
  let row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined
  if (!row) return undefined
  if (
    row.plan_source === 'revenuecat' &&
    row.plan_expires_at &&
    new Date(row.plan_expires_at).getTime() + LAPSE_GRACE_MS < Date.now()
  ) {
    setPlan(row, 'open', row.term, 'revenuecat', null)
    row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow
  }
  return applyMonthlyGrants(row)
}

/**
 * Move an account to a plan. Starting a paid plan grants its credits now
 * (Chambers adds them; the others top up to the allowance). Switching only the
 * term does not reset credits. Going back to Open keeps what is left.
 */
function setPlan(
  user: UserRow,
  plan: PlanId,
  term: Term,
  source: UserRow['plan_source'],
  expiresAt: string | null,
) {
  const next = PLANS[plan]
  db.transaction(() => {
    if (plan === user.plan) {
      db.prepare('UPDATE users SET term = ?, plan_source = ?, plan_expires_at = ? WHERE id = ?').run(
        term,
        plan === 'open' ? 'none' : source,
        expiresAt,
        user.id,
      )
      return
    }
    if (next.recurring) {
      const credits = next.rollover ? user.credits + next.credits : Math.max(user.credits, next.credits)
      db.prepare(
        'UPDATE users SET plan = ?, term = ?, credits = ?, last_grant_at = ?, plan_source = ?, plan_expires_at = ? WHERE id = ?',
      ).run(plan, term, credits, new Date().toISOString(), source, expiresAt, user.id)
      insertLedger.run(user.id, credits - user.credits, `${next.name} plan started`)
    } else {
      db.prepare(
        "UPDATE users SET plan = 'open', last_grant_at = NULL, plan_source = 'none', plan_expires_at = NULL WHERE id = ?",
      ).run(user.id)
      insertLedger.run(user.id, 0, `${PLANS[user.plan].name} plan ended`)
    }
  })()
}

/** Bring an account in line with what RevenueCat says it has paid for. */
function applySubscription(userId: string, active: ActiveSubscription | null) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as UserRow | undefined
  if (!row) return
  if (active) {
    setPlan(row, active.plan, active.term, 'revenuecat', active.expiresAt)
  } else if (row.plan !== 'open' && row.plan_source === 'revenuecat') {
    setPlan(row, 'open', row.term, 'revenuecat', null)
  }
}

function accountView(user: UserRow) {
  const plan = PLANS[user.plan]
  const owner = isOwnerEmail(user.email)
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    owner,
    plan: user.plan,
    planName: plan.name,
    term: user.term,
    credits: user.credits,
    nextGrantAt: plan.recurring && user.last_grant_at ? addMonth(user.last_grant_at).toISOString() : null,
    planSource: user.plan_source,
    planRenewsAt: user.plan_expires_at,
    entitlements: entitlements(user),
    createdAt: user.created_at,
  }
}

function withUser(handler: (req: AuthedRequest, res: Response, user: UserRow) => unknown) {
  return [
    requireAuth,
    async (req: AuthedRequest, res: Response) => {
      const user = loadUser(req.userId!)
      if (!user) {
        res.status(401).json({ error: 'Account not found. Sign in again.' })
        return
      }
      try {
        await handler(req, res, user)
      } catch (err) {
        console.error(err)
        if (!res.headersSent) res.status(500).json({ error: 'Something went wrong. Try again.' })
      }
    },
  ] as const
}

/** Spend credits atomically. Returns false (and spends nothing) if the balance is too low. */
const spend = db.transaction((userId: string, amount: number, reason: string): boolean => {
  if (amount === 0) return true
  const row = db.prepare('SELECT credits FROM users WHERE id = ?').get(userId) as { credits: number }
  if (row.credits < amount) return false
  db.prepare('UPDATE users SET credits = credits - ? WHERE id = ?').run(amount, userId)
  insertLedger.run(userId, -amount, reason)
  return true
})

function notEnoughCredits(res: Response, needed: number, have: number) {
  res.status(402).json({
    error: `This needs ${needed} credit${needed === 1 ? '' : 's'} and you have ${have}. Pick a plan to keep going.`,
    code: 'credits',
  })
}

// ---------- beliefs ----------

type BeliefRow = {
  id: string
  user_id: string
  text: string
  original_text: string
  subject: string
  status: 'desk' | 'held' | 'filed'
  used_line: number
  sample: number
  created_at: string
  updated_at: string
  filed_at: string | null
}

type ExamRow = { id: string; belief_id: string; belief_text: string; body: string; created_at: string }

function getBelief(userId: string, id: string): BeliefRow | undefined {
  return db.prepare('SELECT * FROM beliefs WHERE id = ? AND user_id = ?').get(id, userId) as BeliefRow | undefined
}

function examCount(beliefId: string): number {
  return (db.prepare('SELECT COUNT(*) as n FROM examinations WHERE belief_id = ?').get(beliefId) as { n: number }).n
}

/** The person's own replies (not RQ's answers). */
function replyCount(beliefId: string): number {
  return (db.prepare("SELECT COUNT(*) as n FROM replies WHERE belief_id = ? AND author = 'you'").get(beliefId) as { n: number }).n
}

/** A belief's file number: its place in the order the user wrote them (1, 2, 3…). */
function fileNumber(b: BeliefRow): number {
  return (
    db
      .prepare('SELECT COUNT(*) as n FROM beliefs WHERE user_id = ? AND rowid <= (SELECT rowid FROM beliefs WHERE id = ?)')
      .get(b.user_id, b.id) as { n: number }
  ).n
}

function beliefSummary(b: BeliefRow) {
  const exams = examCount(b.id)
  const replies = replyCount(b.id)
  return {
    id: b.id,
    no: fileNumber(b),
    text: b.text,
    originalText: b.original_text,
    subject: b.subject,
    status: b.status,
    usedLine: Boolean(b.used_line),
    sample: Boolean(b.sample),
    examinations: exams,
    replies,
    createdAt: b.created_at,
    updatedAt: b.updated_at,
    filedAt: b.filed_at,
  }
}

/**
 * How examined the desk is, 0-100. Not whether you were right.
 * Each belief earns up to 3 points: examined, answered (a reply), and settled
 * (held, filed, or rewritten with the sharper line).
 */
function deskScore(userId: string): number {
  const beliefs = db.prepare('SELECT * FROM beliefs WHERE user_id = ?').all(userId) as BeliefRow[]
  if (beliefs.length === 0) return 0
  let points = 0
  for (const b of beliefs) {
    if (examCount(b.id) > 0) points++
    if (replyCount(b.id) > 0) points++
    if (b.status !== 'desk' || b.used_line) points++
  }
  return Math.round((points / (beliefs.length * 3)) * 100)
}

function examView(row: ExamRow) {
  return { id: row.id, beliefText: row.belief_text, createdAt: row.created_at, ...(JSON.parse(row.body) as Examination) }
}

function touch(id: string) {
  db.prepare("UPDATE beliefs SET updated_at = datetime('now') WHERE id = ?").run(id)
}

function cleanText(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const t = v.replace(/\s+/g, ' ').trim()
  if (!t || t.length > MAX_BELIEF_LENGTH) return null
  return t
}

// ---------- routes: public ----------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, examiner: examinerConfigured(), billing: BILLING_MODE, revenuecat: revenueCatConfigured() })
})

app.get('/api/plans', (_req, res) => {
  res.json({ plans: Object.values(PLANS), costs: COST, billing: BILLING_MODE })
})

// ---------- routes: auth & account ----------

const seedSamples = db.transaction((userId: string) => {
  const insert = db.prepare(
    `INSERT INTO beliefs (id, user_id, text, original_text, subject, sample, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, datetime('now', ?), datetime('now', ?))`,
  )
  SAMPLES.forEach((s, i) => {
    const offset = `-${i} minutes`
    insert.run(randomUUID(), userId, s.text, s.text, s.exam.subject, offset, offset)
  })
})

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password } = req.body ?? {}
  if (typeof name !== 'string' || !name.trim()) {
    res.status(400).json({ error: 'Tell us your name.' })
    return
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Enter a valid email address.' })
    return
  }
  if (typeof password !== 'string' || password.length < 8) {
    res.status(400).json({ error: 'Use a password of at least 8 characters.' })
    return
  }
  const normalized = email.trim().toLowerCase()
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(normalized)) {
    res.status(409).json({ error: 'An account with that email already exists. Sign in instead.' })
    return
  }
  const id = randomUUID()
  const hash = await bcrypt.hash(password, 10)
  const open = PLANS.open
  db.transaction(() => {
    db.prepare('INSERT INTO users (id, email, name, password_hash, credits) VALUES (?, ?, ?, ?, ?)').run(
      id,
      normalized,
      name.trim().slice(0, 80),
      hash,
      open.credits,
    )
    insertLedger.run(id, open.credits, 'Welcome credits')
    seedSamples(id)
  })()
  res.status(201).json({ token: signToken(id), account: accountView(loadUser(id)!) })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required.' })
    return
  }
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase()) as
    | UserRow
    | undefined
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.status(401).json({ error: 'That email and password do not match.' })
    return
  }
  res.json({ token: signToken(user.id), account: accountView(loadUser(user.id)!) })
})

app.get('/api/me', ...withUser((_req, res, user) => res.json({ account: accountView(user) })))

app.patch(
  '/api/me',
  ...withUser((req, res, user) => {
    const { name } = req.body ?? {}
    if (typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Your name cannot be empty.' })
      return
    }
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name.trim().slice(0, 80), user.id)
    res.json({ account: accountView(loadUser(user.id)!) })
  }),
)

app.get(
  '/api/ledger',
  ...withUser((_req, res, user) => {
    const rows = db
      .prepare('SELECT delta, reason, created_at as createdAt FROM ledger WHERE user_id = ? ORDER BY id DESC LIMIT 50')
      .all(user.id)
    res.json({ entries: rows })
  }),
)

app.post(
  '/api/plan',
  ...withUser((req, res, user) => {
    const { plan, term } = req.body ?? {}
    if (!isPlanId(plan) || !isTerm(term)) {
      res.status(400).json({ error: 'Choose a plan and a term.' })
      return
    }
    if (BILLING_MODE === 'live') {
      // Paid plans start and end through RevenueCat checkout and its webhooks.
      res.status(409).json({
        error:
          plan === 'open'
            ? 'To go back to Open, cancel your subscription from Manage subscription. You keep your plan until the period ends.'
            : 'Paid plans start through checkout.',
        code: 'checkout',
      })
      return
    }
    setPlan(user, plan, term, 'preview', null)
    res.json({ account: accountView(loadUser(user.id)!) })
  }),
)

// The app calls this right after a checkout finishes, so the plan shows up
// without waiting for the webhook. It asks RevenueCat directly; nothing the
// client sends decides the plan.
app.post(
  '/api/billing/sync',
  ...withUser(async (_req, res, user) => {
    if (BILLING_MODE !== 'live' || !revenueCatConfigured()) {
      res.json({ account: accountView(user) })
      return
    }
    try {
      applySubscription(user.id, await fetchActiveSubscription(user.id))
    } catch (err) {
      console.error('RevenueCat sync failed', err)
      res.status(502).json({ error: 'Could not reach the billing service. Your plan will update shortly.' })
      return
    }
    res.json({ account: accountView(loadUser(user.id)!) })
  }),
)

// RevenueCat calls this after every subscription change. Configure the URL and
// the Authorization header value in RevenueCat: Project settings > Integrations > Webhooks.
app.post('/api/revenuecat/webhook', async (req, res) => {
  if (!verifyWebhookAuth(req)) {
    res.status(401).json({ error: 'Invalid webhook authorization' })
    return
  }
  const event = req.body?.event as RevenueCatEvent | undefined
  if (!event?.type || !event.app_user_id) {
    res.status(400).json({ error: 'Malformed webhook payload' })
    return
  }
  if (event.type === 'TEST') {
    res.json({ received: true })
    return
  }
  const known = db.prepare('SELECT id FROM users WHERE id = ?')
  const userIds = eventUserIds(event).filter((id) => known.get(id))
  try {
    for (const id of userIds) {
      if (revenueCatConfigured()) {
        // Ask RevenueCat for the current state instead of trusting event order.
        applySubscription(id, await fetchActiveSubscription(id))
      } else {
        const fromEvent = subscriptionFromEvent(event)
        if (fromEvent !== undefined) applySubscription(id, fromEvent)
      }
    }
  } catch (err) {
    console.error('RevenueCat webhook failed', err)
    // A non-2xx response makes RevenueCat retry the delivery later.
    res.status(500).json({ error: 'Could not apply the event' })
    return
  }
  res.json({ received: true, users: userIds.length })
})

// ---------- routes: beliefs ----------

app.get(
  '/api/beliefs',
  ...withUser((req, res, user) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    const status = typeof req.query.status === 'string' ? req.query.status : ''
    const where = ['user_id = ?']
    const params: unknown[] = [user.id]
    if (q) {
      where.push('(text LIKE ? OR original_text LIKE ? OR subject LIKE ?)')
      const like = `%${q.replace(/[%_]/g, '')}%`
      params.push(like, like, like)
    }
    if (status === 'desk' || status === 'held' || status === 'filed') {
      where.push('status = ?')
      params.push(status)
    }
    const rows = db
      .prepare(`SELECT * FROM beliefs WHERE ${where.join(' AND ')} ORDER BY updated_at DESC`)
      .all(...params) as BeliefRow[]
    res.json({ beliefs: rows.map(beliefSummary), score: deskScore(user.id) })
  }),
)

app.post(
  '/api/beliefs',
  ...withUser((req, res, user) => {
    const text = cleanText(req.body?.text)
    if (!text) {
      res.status(400).json({ error: `Write your belief in one sentence, up to ${MAX_BELIEF_LENGTH} characters.` })
      return
    }
    const cost = entitlements(user).beliefCost
    if (!spend(user.id, cost, 'New belief')) {
      notEnoughCredits(res, cost, user.credits)
      return
    }
    const id = randomUUID()
    db.prepare('INSERT INTO beliefs (id, user_id, text, original_text) VALUES (?, ?, ?, ?)').run(id, user.id, text, text)
    res.status(201).json({ belief: beliefSummary(getBelief(user.id, id)!), account: accountView(loadUser(user.id)!) })
  }),
)

function beliefDetail(user: UserRow, b: BeliefRow) {
  const ent = entitlements(user)
  const exams = (
    db.prepare('SELECT * FROM examinations WHERE belief_id = ? ORDER BY created_at DESC, rowid DESC').all(b.id) as ExamRow[]
  ).map(examView)
  const replies = db
    .prepare('SELECT id, author, text, created_at as createdAt FROM replies WHERE belief_id = ? ORDER BY created_at ASC, rowid ASC')
    .all(b.id)
  const examined = exams.length > 0
  return {
    belief: beliefSummary(b),
    examinations: ent.keepsHistory ? exams : exams.slice(0, 1),
    olderHidden: ent.keepsHistory ? 0 : Math.max(0, exams.length - 1),
    replies,
    nextExamCost: b.sample && !examined ? 0 : examined ? ent.reExamCost : ent.examCost,
  }
}

app.get(
  '/api/beliefs/:id',
  ...withUser((req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    if (!b) {
      res.status(404).json({ error: 'That belief is not on your desk.' })
      return
    }
    res.json(beliefDetail(user, b))
  }),
)

app.delete(
  '/api/beliefs/:id',
  ...withUser((req, res, user) => {
    const result = db.prepare('DELETE FROM beliefs WHERE id = ? AND user_id = ?').run(String(req.params.id), user.id)
    res.status(result.changes ? 204 : 404).end()
  }),
)

app.post(
  '/api/beliefs/:id/examine',
  ...withUser(async (req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    if (!b) {
      res.status(404).json({ error: 'That belief is not on your desk.' })
      return
    }
    const cost = beliefDetail(user, b).nextExamCost
    if (user.credits < cost) {
      notEnoughCredits(res, cost, user.credits)
      return
    }

    let exam: Examination
    const sample = b.sample && examCount(b.id) === 0 ? SAMPLES.find((s) => s.text === b.original_text) : undefined
    if (sample) {
      exam = sample.exam
    } else {
      const replies = (db.prepare("SELECT text FROM replies WHERE belief_id = ? AND author = 'you' ORDER BY created_at, rowid").all(b.id) as {
        text: string
      }[]).map((r) => r.text)
      try {
        exam = await examineBelief(b.text, replies)
      } catch (err) {
        if (err instanceof ExaminerUnavailable) {
          res.status(503).json({ error: err.message })
          return
        }
        throw err
      }
    }

    // Charge only once the examination has come back.
    if (!spend(user.id, cost, cost ? 'Examination' : 'Free examination')) {
      notEnoughCredits(res, cost, loadUser(user.id)!.credits)
      return
    }
    const { subject, ...body } = exam
    db.prepare('INSERT INTO examinations (id, belief_id, belief_text, body) VALUES (?, ?, ?, ?)').run(
      randomUUID(),
      b.id,
      b.text,
      JSON.stringify({ subject, ...body }),
    )
    db.prepare("UPDATE beliefs SET subject = ?, updated_at = datetime('now') WHERE id = ?").run(
      subject.slice(0, 24) || 'General',
      b.id,
    )
    const fresh = loadUser(user.id)!
    res.json({ ...beliefDetail(fresh, getBelief(user.id, b.id)!), account: accountView(fresh) })
  }),
)

// The person argues; RQ argues back. Both turns are saved together, and the turn
// is charged only once RQ's answer has come back.
app.post(
  '/api/beliefs/:id/replies',
  ...withUser(async (req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    if (!b) {
      res.status(404).json({ error: 'That belief is not on your desk.' })
      return
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 2000) : ''
    if (!text) {
      res.status(400).json({ error: 'Make your point first.' })
      return
    }
    const cost = entitlements(user).argueCost
    if (user.credits < cost) {
      notEnoughCredits(res, cost, user.credits)
      return
    }
    const thread = db
      .prepare('SELECT author, text FROM replies WHERE belief_id = ? ORDER BY created_at, rowid')
      .all(b.id) as { author: 'you' | 'rq'; text: string }[]
    const latest = db
      .prepare('SELECT body FROM examinations WHERE belief_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1')
      .get(b.id) as { body: string } | undefined
    const opening = latest ? (JSON.parse(latest.body) as Examination).otherSide : null

    let answer: string
    try {
      answer = await argueBack(b.text, opening, [...thread.slice(-20), { author: 'you', text }])
    } catch (err) {
      if (err instanceof ExaminerUnavailable) {
        res.status(503).json({ error: err.message })
        return
      }
      throw err
    }
    if (!spend(user.id, cost, 'Argument')) {
      notEnoughCredits(res, cost, loadUser(user.id)!.credits)
      return
    }
    const insert = db.prepare('INSERT INTO replies (id, belief_id, author, text) VALUES (?, ?, ?, ?)')
    db.transaction(() => {
      insert.run(randomUUID(), b.id, 'you', text)
      insert.run(randomUUID(), b.id, 'rq', answer)
    })()
    touch(b.id)
    const fresh = loadUser(user.id)!
    res.status(201).json({ ...beliefDetail(fresh, getBelief(user.id, b.id)!), account: accountView(fresh) })
  }),
)

app.post(
  '/api/beliefs/:id/hold',
  ...withUser((req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    if (!b) {
      res.status(404).json({ error: 'That belief is not on your desk.' })
      return
    }
    if (b.status === 'filed') {
      res.status(409).json({ error: 'Take it out of the repository first.' })
      return
    }
    db.prepare("UPDATE beliefs SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
      b.status === 'held' ? 'desk' : 'held',
      b.id,
    )
    res.json(beliefDetail(user, getBelief(user.id, b.id)!))
  }),
)

app.post(
  '/api/beliefs/:id/use-line',
  ...withUser((req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    const latest = b
      ? (db.prepare('SELECT * FROM examinations WHERE belief_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1').get(b.id) as
          | ExamRow
          | undefined)
      : undefined
    if (!b || !latest) {
      res.status(404).json({ error: 'Examine this belief first.' })
      return
    }
    const line = cleanText((JSON.parse(latest.body) as Examination).sharperLine) ?? b.text
    db.prepare("UPDATE beliefs SET text = ?, used_line = 1, updated_at = datetime('now') WHERE id = ?").run(line, b.id)
    res.json(beliefDetail(user, getBelief(user.id, b.id)!))
  }),
)

app.post(
  '/api/beliefs/:id/file',
  ...withUser((req, res, user) => {
    const b = getBelief(user.id, String(req.params.id))
    if (!b) {
      res.status(404).json({ error: 'That belief is not on your desk.' })
      return
    }
    if (!entitlements(user).canFile) {
      res.status(403).json({ error: 'Filing into the repository is part of Chambers.', code: 'plan' })
      return
    }
    if (b.status === 'filed') {
      db.prepare("UPDATE beliefs SET status = 'desk', filed_at = NULL, updated_at = datetime('now') WHERE id = ?").run(b.id)
    } else {
      if (examCount(b.id) === 0) {
        res.status(409).json({ error: 'Examine a belief before you file it.' })
        return
      }
      db.prepare(
        "UPDATE beliefs SET status = 'filed', filed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?",
      ).run(b.id)
    }
    res.json(beliefDetail(user, getBelief(user.id, b.id)!))
  }),
)

app.get(
  '/api/export',
  ...withUser((_req, res, user) => {
    if (!entitlements(user).canExport) {
      res.status(403).json({ error: 'Export is part of Chambers.', code: 'plan' })
      return
    }
    const beliefs = db.prepare('SELECT * FROM beliefs WHERE user_id = ? ORDER BY created_at').all(user.id) as BeliefRow[]
    const shelf = beliefs.map((b) => ({
      ...beliefSummary(b),
      examinations: (
        db.prepare('SELECT * FROM examinations WHERE belief_id = ? ORDER BY created_at').all(b.id) as ExamRow[]
      ).map(examView),
      replies: db.prepare('SELECT author, text, created_at as createdAt FROM replies WHERE belief_id = ? ORDER BY created_at, rowid').all(b.id),
    }))
    res.setHeader('Content-Disposition', 'attachment; filename="rq-shelf.json"')
    res.json({ exportedAt: new Date().toISOString(), name: user.name, score: deskScore(user.id), beliefs: shelf })
  }),
)

app.listen(PORT, () => {
  console.log(`RQ API listening on :${PORT} (examiner ${examinerConfigured() ? 'on' : 'off'}, billing ${BILLING_MODE})`)
})
