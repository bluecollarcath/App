// The website build of RQ (vite --mode site) runs as a claude.ai artifact with no server.
// Each visitor is their claude.ai account; their desk lives in the artifact's private
// per-person database, and examinations are written by Claude through the page.
// This file answers the same routes as server/src/index.ts, with the same rules.

import { COST, PLANS, isPlanId, isTerm, type PlanId, type Term } from '../../../server/src/plans'
import { SAMPLES } from '../../../server/src/samples'
import { ARGUER_SYSTEM, EXAMINER_SYSTEM, rebuttalPrompt, type ThreadEntry } from '../../../server/src/prompts'
import { ApiError } from './api'

export const SITE = import.meta.env.MODE === 'site'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Snap = { exists: boolean; id: string; data(): any; metadata: { fromCache: boolean } }
type DocRef = { get(): Promise<Snap>; set(d: object): Promise<void>; delete(): Promise<void> }
type Coll = { doc(id?: string): DocRef; get(): Promise<{ docs: Snap[]; metadata: { fromCache: boolean } }> }
type DB = { doc(p: string): DocRef; collection(p: string): Coll }
type Sample = ((input: string, o?: object) => Promise<{ text: string }>) & { json<T>(input: string, o?: object): Promise<T> }
type User = { id(): Promise<string | null>; isOwner(): Promise<boolean>; me(): Promise<{ name?: string; email?: string }> }
declare global {
  interface Window {
    claude?: { use(name: string): Promise<any> }
  }
}

const use = <T,>(name: string): Promise<T | null> => window.claude?.use(name).catch(() => null) ?? Promise.resolve(null)

const MAX_BELIEF_LENGTH = 280
const LEDGER_KEEP = 50

type Exam = {
  id: string
  beliefText: string
  createdAt: string
  otherSide: string
  assumptions: string[]
  whereItHolds: string
  sharperLine: string
  subject: string
}
type BeliefDoc = {
  no: number
  text: string
  originalText: string
  subject: string
  status: 'desk' | 'held' | 'filed'
  usedLine: boolean
  sample: boolean
  createdAt: string
  updatedAt: string
  filedAt: string | null
  exams: Exam[] // newest first
  /** The argument: the person's replies and RQ's answers. Older replies have no author: they are the person's. */
  replies: { id: string; author?: 'you' | 'rq'; text: string; createdAt: string }[]
}
type AccountDoc = {
  name: string
  plan: PlanId
  term: Term
  credits: number
  lastGrantAt: string | null
  planSource: 'none' | 'preview'
  createdAt: string
  nextNo: number
  ledger: { delta: number; reason: string; createdAt: string }[] // newest first
}
type Belief = BeliefDoc & { id: string }

type Ctx = {
  db: DB
  uid: string
  owner: boolean
  profileName: string
  email: string
  sample: Sample | null
  acct: AccountDoc
  beliefs: Map<string, BeliefDoc>
}

const now = () => new Date().toISOString()
const uuid = () => crypto.randomUUID()

function fail(status: number, error: string, code?: string): never {
  throw new ApiError(status, error, code)
}

// ---------- loading the visitor's desk ----------

let ctxPromise: Promise<Ctx> | null = null

async function getFresh<T extends { metadata: { fromCache: boolean } }>(read: () => Promise<T>): Promise<T> {
  // A cached read may be stale or empty when the store has data; wait for a confirmed one.
  for (let i = 0; i < 4; i++) {
    const r = await read()
    if (!r.metadata.fromCache) return r
    await new Promise((res) => setTimeout(res, 800 * (i + 1)))
  }
  fail(503, 'Your desk could not be reached. Check your connection and reload.')
}

async function load(): Promise<Ctx> {
  const [db, user, sample] = await Promise.all([use<DB>('db'), use<User>('user'), use<Sample>('sample')])
  const uid = (await user?.id()) ?? null
  if (!db || !user || !uid) fail(401, 'Sign in to claude.ai to use RQ.', 'signin')
  const [owner, me] = await Promise.all([user.isOwner().catch(() => false), user.me().catch(() => ({}) as any)])
  const base = `data/users/${uid}`
  const acctSnap = await getFresh(() => db.doc(`${base}/account`).get())
  const list = await getFresh(() => db.collection(`${base}/lists/beliefs`).get())

  let acct = acctSnap.exists ? ({ ...acctSnap.data() } as AccountDoc) : null
  const beliefs = new Map<string, BeliefDoc>(list.docs.map((d) => [d.id, structuredClone(d.data()) as BeliefDoc]))
  const ctx: Ctx = {
    db,
    uid,
    owner,
    profileName: me?.name ?? '',
    email: me?.email ?? '',
    sample,
    acct: acct as AccountDoc,
    beliefs,
  }

  if (!acct) {
    // First visit: welcome credits and the three sample beliefs, as on sign-up.
    const t = Date.now()
    acct = {
      name: '',
      plan: 'open',
      term: 'monthly',
      credits: PLANS.open.credits,
      lastGrantAt: null,
      planSource: 'none',
      createdAt: now(),
      nextNo: 1,
      ledger: [{ delta: PLANS.open.credits, reason: 'Welcome credits', createdAt: now() }],
    }
    // Save the account first, so a visit cut short never seeds the samples twice.
    acct.nextNo = SAMPLES.length + 1
    ctx.acct = acct
    await saveAccount(ctx)
    for (const [i, s] of SAMPLES.entries()) {
      const at = new Date(t - i * 60_000).toISOString()
      await saveBelief(ctx, uuid(), {
        no: i + 1,
        text: s.text,
        originalText: s.text,
        subject: s.exam.subject,
        status: 'desk',
        usedLine: false,
        sample: true,
        createdAt: at,
        updatedAt: at,
        filedAt: null,
        exams: [],
        replies: [],
      })
    }
  }
  if (applyMonthlyGrants(ctx)) await saveAccount(ctx)
  return ctx
}

function ctx(): Promise<Ctx> {
  ctxPromise ??= load().catch((e) => {
    ctxPromise = null
    throw e
  })
  return ctxPromise
}

async function saveAccount(c: Ctx) {
  c.acct.ledger = c.acct.ledger.slice(0, LEDGER_KEEP)
  await c.db.doc(`data/users/${c.uid}/account`).set(c.acct)
}

async function saveBelief(c: Ctx, id: string, b: BeliefDoc) {
  c.beliefs.set(id, b)
  await c.db.collection(`data/users/${c.uid}/lists/beliefs`).doc(id).set(b)
}

// ---------- plans & credits (same rules as the server) ----------

function addMonth(iso: string): Date {
  const d = new Date(iso)
  d.setUTCMonth(d.getUTCMonth() + 1)
  return d
}

function ledger(c: Ctx, delta: number, reason: string) {
  c.acct.ledger.unshift({ delta, reason, createdAt: now() })
}

function applyMonthlyGrants(c: Ctx): boolean {
  const plan = PLANS[c.acct.plan]
  if (!plan.recurring || !c.acct.lastGrantAt) return false
  let granted = false
  while (addMonth(c.acct.lastGrantAt) <= new Date()) {
    c.acct.lastGrantAt = addMonth(c.acct.lastGrantAt).toISOString()
    const next = plan.rollover ? c.acct.credits + plan.credits : plan.credits
    ledger(c, next - c.acct.credits, `${plan.name} monthly credits`)
    c.acct.credits = next
    granted = true
  }
  return granted
}

function entitlements(c: Ctx) {
  const plan = PLANS[c.acct.plan]
  if (c.owner) {
    return { beliefCost: 0, examCost: 0, argueCost: 0, reExamCost: 0, rollover: true, canFile: true, keepsHistory: true, canExport: true }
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

function accountView(c: Ctx) {
  const a = c.acct
  const plan = PLANS[a.plan]
  return {
    id: c.uid,
    email: c.email,
    name: a.name || c.profileName,
    owner: c.owner,
    plan: a.plan,
    planName: plan.name,
    term: a.term,
    credits: a.credits,
    nextGrantAt: plan.recurring && a.lastGrantAt ? addMonth(a.lastGrantAt).toISOString() : null,
    planSource: a.planSource,
    planRenewsAt: null,
    entitlements: entitlements(c),
    createdAt: a.createdAt,
  }
}

function setPlan(c: Ctx, plan: PlanId, term: Term) {
  const a = c.acct
  const next = PLANS[plan]
  if (plan === a.plan) {
    a.term = term
    return
  }
  if (next.recurring) {
    const credits = next.rollover ? a.credits + next.credits : Math.max(a.credits, next.credits)
    ledger(c, credits - a.credits, `${next.name} plan started`)
    Object.assign(a, { plan, term, credits, lastGrantAt: now(), planSource: 'preview' })
  } else {
    ledger(c, 0, `${PLANS[a.plan].name} plan ended`)
    Object.assign(a, { plan: 'open', lastGrantAt: null, planSource: 'none' })
  }
}

function spend(c: Ctx, amount: number, reason: string) {
  if (amount === 0) return
  if (c.acct.credits < amount) notEnough(c, amount)
  c.acct.credits -= amount
  ledger(c, -amount, reason)
}

function notEnough(c: Ctx, needed: number): never {
  fail(
    402,
    `This needs ${needed} credit${needed === 1 ? '' : 's'} and you have ${c.acct.credits}. Pick a plan to keep going.`,
    'credits',
  )
}

// ---------- beliefs ----------

const withAuthor = (r: BeliefDoc['replies'][number]) => ({ ...r, author: r.author ?? ('you' as const) })
/** The person's own replies, not RQ's answers. */
const mine = (b: BeliefDoc) => b.replies.filter((r) => (r.author ?? 'you') === 'you')

function summary(id: string, b: BeliefDoc) {
  return {
    id,
    no: b.no,
    text: b.text,
    originalText: b.originalText,
    subject: b.subject,
    status: b.status,
    usedLine: b.usedLine,
    sample: b.sample,
    examinations: b.exams.length,
    replies: mine(b).length,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    filedAt: b.filedAt,
  }
}

function score(c: Ctx): number {
  const all = [...c.beliefs.values()]
  if (!all.length) return 0
  let points = 0
  for (const b of all) {
    if (b.exams.length) points++
    if (mine(b).length) points++
    if (b.status !== 'desk' || b.usedLine) points++
  }
  return Math.round((points / (all.length * 3)) * 100)
}

function detail(c: Ctx, id: string, b: BeliefDoc) {
  const ent = entitlements(c)
  const examined = b.exams.length > 0
  return {
    belief: summary(id, b),
    examinations: ent.keepsHistory ? b.exams : b.exams.slice(0, 1),
    olderHidden: ent.keepsHistory ? 0 : Math.max(0, b.exams.length - 1),
    replies: b.replies.map(withAuthor),
    nextExamCost: b.sample && !examined ? 0 : examined ? ent.reExamCost : ent.examCost,
  }
}

function getBelief(c: Ctx, id: string): Belief {
  const b = c.beliefs.get(id)
  if (!b) fail(404, 'That belief is not on your desk.')
  return { ...structuredClone(b), id }
}

function cleanText(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const t = v.replace(/\s+/g, ' ').trim()
  return t && t.length <= MAX_BELIEF_LENGTH ? t : null
}

const EXAMINER = `${EXAMINER_SYSTEM}

Reply with only one JSON object with exactly these fields:
- "otherSide": string, 2-4 sentences.
- "assumptions": array of 3-5 strings, each one sentence.
- "whereItHolds": string, 1-3 sentences.
- "sharperLine": string, one sentence under 280 characters.
- "subject": string, one or two words, e.g. "Work", "Money", "Health", "Politics".`

const CLAUDE_ERRORS: Record<string, string> = {
  not_granted: 'RQ needs your permission to use Claude. Allow it when asked, then try again.',
  sampling_disabled: 'Claude is not available for this account, so RQ cannot answer here.',
  rate_limited: 'You have reached a usage limit. Try again in a little while.',
  session_expired: 'Sign in to claude.ai again, then try once more.',
}

async function argue(c: Ctx, belief: string, opening: string | null, thread: ThreadEntry[]) {
  if (!c.sample) fail(503, 'RQ cannot argue back here. Open RQ on claude.ai.')
  try {
    const { text } = await c.sample(`${ARGUER_SYSTEM}\n\n${rebuttalPrompt(belief, opening, thread)}`, { cache: false })
    const answer = text.trim().slice(0, 4000)
    if (!answer) fail(503, 'RQ’s reply came back empty. Try again.')
    return answer
  } catch (e: any) {
    if (e instanceof ApiError) throw e
    fail(503, CLAUDE_ERRORS[e?.code] ?? (e?.code === 'refused' ? 'RQ would not answer that. Try making your point differently.' : 'RQ’s reply did not come back. Try again.'))
  }
}

async function examine(c: Ctx, text: string, replies: string[]) {
  if (!c.sample) fail(503, 'The examiner is not available here. Open RQ on claude.ai to examine beliefs.')
  const prior = replies.length
    ? `\n\nThe person has already replied to an earlier examination. Take their replies into account:\n${replies.map((r) => `- ${r}`).join('\n')}`
    : ''
  let out: any
  try {
    out = await c.sample.json(`${EXAMINER}\n\nBelief: ${text}${prior}`, { cache: false })
  } catch (e: any) {
    fail(503, CLAUDE_ERRORS[e?.code] ?? (e?.code === 'refused' ? 'RQ could not examine this belief. Try wording it differently.' : 'The examination did not come back. Try again.'))
  }
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const exam = {
    otherSide: str(out?.otherSide),
    assumptions: Array.isArray(out?.assumptions) ? out.assumptions.map(str).filter(Boolean).slice(0, 6) : [],
    whereItHolds: str(out?.whereItHolds),
    sharperLine: str(out?.sharperLine),
    subject: str(out?.subject) || 'General',
  }
  if (!exam.otherSide || !exam.sharperLine) fail(503, 'The examination came back incomplete. Try again.')
  return exam
}

// ---------- the router ----------

let queue: Promise<unknown> = Promise.resolve()

/** Same contract as the HTTP API. Calls run one at a time, so writes never overlap. */
export function siteApi<T>(path: string, options: RequestInit = {}): Promise<T> {
  const run = queue.then(() => route(path, (options.method ?? 'GET').toUpperCase(), options.body))
  queue = run.catch(() => {})
  return run as Promise<T>
}

async function route(path: string, method: string, rawBody: unknown): Promise<unknown> {
  const url = new URL(path, 'https://rq.local')
  const p = url.pathname
  const body = typeof rawBody === 'string' && rawBody ? JSON.parse(rawBody) : {}

  if (p === '/plans') return { plans: Object.values(PLANS), costs: COST, billing: 'preview' }

  const c = await ctx()

  if (p === '/me' && method === 'GET') return { account: accountView(c) }
  if (p === '/me' && method === 'PATCH') {
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : ''
    if (!name) fail(400, 'Your name cannot be empty.')
    c.acct.name = name
    await saveAccount(c)
    return { account: accountView(c) }
  }
  if (p === '/ledger') return { entries: c.acct.ledger }
  if (p === '/billing/sync') return { account: accountView(c) }
  if (p === '/plan') {
    if (!isPlanId(body.plan) || !isTerm(body.term)) fail(400, 'Choose a plan and a term.')
    setPlan(c, body.plan, body.term)
    await saveAccount(c)
    return { account: accountView(c) }
  }
  if (p === '/export') {
    if (!entitlements(c).canExport) fail(403, 'Export is part of Chambers.', 'plan')
    const beliefs = [...c.beliefs.entries()]
      .sort((a, b) => a[1].no - b[1].no)
      .map(([id, b]) => ({ ...summary(id, b), examinations: [...b.exams].reverse(), replies: b.replies.map(withAuthor) }))
    return { exportedAt: now(), name: accountView(c).name, score: score(c), beliefs }
  }

  if (p === '/beliefs' && method === 'GET') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const status = url.searchParams.get('status') ?? ''
    const rows = [...c.beliefs.entries()]
      .filter(([, b]) => !q || [b.text, b.originalText, b.subject].some((s) => s.toLowerCase().includes(q)))
      .filter(([, b]) => !['desk', 'held', 'filed'].includes(status) || b.status === status)
      .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))
    return { beliefs: rows.map(([id, b]) => summary(id, b)), score: score(c) }
  }
  if (p === '/beliefs' && method === 'POST') {
    const text = cleanText(body.text)
    if (!text) fail(400, `Write your belief in one sentence, up to ${MAX_BELIEF_LENGTH} characters.`)
    spend(c, entitlements(c).beliefCost, 'New belief')
    const id = uuid()
    const t = now()
    const b: BeliefDoc = {
      no: c.acct.nextNo++,
      text,
      originalText: text,
      subject: 'General',
      status: 'desk',
      usedLine: false,
      sample: false,
      createdAt: t,
      updatedAt: t,
      filedAt: null,
      exams: [],
      replies: [],
    }
    await saveBelief(c, id, b)
    await saveAccount(c)
    return { belief: summary(id, b), account: accountView(c) }
  }

  const m = p.match(/^\/beliefs\/([\w-]+)(?:\/([\w-]+))?$/)
  if (!m) fail(404, 'Not found.')
  const [, id, action] = m
  const b = getBelief(c, id)
  const { id: _omit, ...doc } = b
  void _omit
  const save = async () => {
    doc.updatedAt = now()
    await saveBelief(c, id, doc)
  }

  if (!action && method === 'GET') return detail(c, id, doc)
  if (!action && method === 'DELETE') {
    c.beliefs.delete(id)
    await c.db.collection(`data/users/${c.uid}/lists/beliefs`).doc(id).delete()
    return undefined
  }
  if (action === 'examine') {
    const cost = detail(c, id, doc).nextExamCost
    if (c.acct.credits < cost) notEnough(c, cost)
    const sample = doc.sample && !doc.exams.length ? SAMPLES.find((s) => s.text === doc.originalText) : undefined
    const exam = sample
      ? sample.exam
      : await examine(
          c,
          doc.text,
          mine(doc).map((r) => r.text),
        )
    // Charge only once the examination has come back.
    spend(c, cost, cost ? 'Examination' : 'Free examination')
    doc.exams.unshift({ id: uuid(), beliefText: doc.text, createdAt: now(), ...exam })
    doc.subject = exam.subject.slice(0, 24) || 'General'
    await save()
    await saveAccount(c)
    return { ...detail(c, id, doc), account: accountView(c) }
  }
  if (action === 'replies') {
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 2000) : ''
    if (!text) fail(400, 'Make your point first.')
    // The person argues; RQ argues back. Charged only once RQ's answer has come back.
    const cost = entitlements(c).argueCost
    if (c.acct.credits < cost) notEnough(c, cost)
    const thread = [...doc.replies.map(withAuthor).slice(-20), { author: 'you' as const, text }]
    const answer = await argue(c, doc.text, doc.exams[0]?.otherSide ?? null, thread)
    spend(c, cost, 'Argument')
    doc.replies.push({ id: uuid(), author: 'you', text, createdAt: now() }, { id: uuid(), author: 'rq', text: answer, createdAt: now() })
    await save()
    await saveAccount(c)
    return { ...detail(c, id, doc), account: accountView(c) }
  }
  if (action === 'hold') {
    if (doc.status === 'filed') fail(409, 'Take it out of the repository first.')
    doc.status = doc.status === 'held' ? 'desk' : 'held'
    await save()
    return detail(c, id, doc)
  }
  if (action === 'use-line') {
    const latest = doc.exams[0]
    if (!latest) fail(404, 'Examine this belief first.')
    doc.text = cleanText(latest.sharperLine) ?? doc.text
    doc.usedLine = true
    await save()
    return detail(c, id, doc)
  }
  if (action === 'file') {
    if (!entitlements(c).canFile) fail(403, 'Filing into the repository is part of Chambers.', 'plan')
    if (doc.status === 'filed') {
      doc.status = 'desk'
      doc.filedAt = null
    } else {
      if (!doc.exams.length) fail(409, 'Examine a belief before you file it.')
      doc.status = 'filed'
      doc.filedAt = now()
    }
    await save()
    return detail(c, id, doc)
  }
  fail(404, 'Not found.')
}
