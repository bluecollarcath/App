import { SITE, siteApi } from './site'

const TOKEN_KEY = 'rq_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (SITE) return siteApi<T>(path, options)
  const token = getToken()
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  if (res.status === 204) return undefined as T
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, body.error ?? 'Something went wrong. Try again.', body.code)
  return body as T
}

export type PlanId = 'open' | 'practice' | 'review' | 'chambers'
export type Term = 'monthly' | 'yearly'

export type Entitlements = {
  beliefCost: number
  argueCost: number
  examCost: number
  reExamCost: number
  rollover: boolean
  canFile: boolean
  keepsHistory: boolean
  canExport: boolean
}

export type Account = {
  id: string
  email: string
  name: string
  owner: boolean
  plan: PlanId
  planName: string
  term: Term
  credits: number
  nextGrantAt: string | null
  planSource: 'none' | 'preview' | 'revenuecat'
  planRenewsAt: string | null
  entitlements: Entitlements
  createdAt: string
}

export type Plan = {
  id: PlanId
  name: string
  monthlyCents: number
  yearlyCents: number
  credits: number
  recurring: boolean
  rollover: boolean
  perks: string[]
}

export type BeliefSummary = {
  id: string
  /** File number, in the order the beliefs were written. */
  no: number
  text: string
  originalText: string
  subject: string
  status: 'desk' | 'held' | 'filed'
  usedLine: boolean
  sample: boolean
  examinations: number
  replies: number
  createdAt: string
  updatedAt: string
  filedAt: string | null
}

export type Examination = {
  id: string
  beliefText: string
  createdAt: string
  otherSide: string
  assumptions: string[]
  whereItHolds: string
  sharperLine: string
  subject: string
}

export type BeliefDetail = {
  belief: BeliefSummary
  examinations: Examination[]
  olderHidden: number
  /** The argument, oldest first: the person's replies and RQ's answers. */
  replies: { id: string; author: 'you' | 'rq'; text: string; createdAt: string }[]
  nextExamCost: number
}

/** SQLite returns "YYYY-MM-DD HH:MM:SS" in UTC; ISO strings pass through. */
export function parseDate(s: string): Date {
  return new Date(s.includes('T') ? s : s.replace(' ', 'T') + 'Z')
}

export function money(cents: number): string {
  return cents === 0 ? 'Free' : `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`
}
