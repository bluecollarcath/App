import type { Request } from 'express'
import { isPlanId, type PlanId, type Term } from './plans.js'

// RevenueCat is the source of truth for paid plans when BILLING_MODE=live.
//
// Product identifiers tell us the plan and the term. The default convention is
// rq_<plan>_<monthly|yearly> (e.g. rq_chambers_yearly); any product id that
// contains the plan name works, and "year"/"annual" in it means yearly.
// Entitlements named practice / review / chambers are used as a fallback.

const RC_SECRET_KEY = process.env.REVENUECAT_SECRET_KEY
const RC_WEBHOOK_SECRET = process.env.REVENUECAT_WEBHOOK_SECRET

export const BILLING_MODE = process.env.BILLING_MODE === 'live' ? 'live' : 'preview'

const PAID: PlanId[] = ['practice', 'review', 'chambers']
const RANK: Record<PlanId, number> = { open: 0, practice: 1, review: 2, chambers: 3 }

export function revenueCatConfigured(): boolean {
  return Boolean(RC_SECRET_KEY)
}

export function verifyWebhookAuth(req: Request): boolean {
  if (!RC_WEBHOOK_SECRET) return BILLING_MODE !== 'live' // never accept unsigned webhooks in live mode
  return req.headers.authorization === `Bearer ${RC_WEBHOOK_SECRET}`
}

export function productToPlan(productId: string | null | undefined): { plan: PlanId; term: Term } | null {
  if (!productId) return null
  const id = productId.toLowerCase()
  // Check the most specific (highest) plan first, so "chambers" never matches as something else.
  const plan = [...PAID].reverse().find((p) => id.includes(p))
  if (!plan) return null
  return { plan, term: /year|annual|p1y/.test(id) ? 'yearly' : 'monthly' }
}

export type ActiveSubscription = { plan: PlanId; term: Term; expiresAt: string | null; productId: string }

type SubscriberResponse = {
  subscriber: {
    subscriptions: Record<string, { expires_date: string | null; refunded_at?: string | null }>
    entitlements: Record<string, { expires_date: string | null; product_identifier: string }>
  }
}

function isActive(expires: string | null): boolean {
  return !expires || new Date(expires) > new Date()
}

/**
 * Ask RevenueCat which paid plan this customer has right now.
 * Returns null when they have none, and throws if RevenueCat cannot be reached.
 */
export async function fetchActiveSubscription(appUserId: string): Promise<ActiveSubscription | null> {
  if (!RC_SECRET_KEY) throw new Error('REVENUECAT_SECRET_KEY is not set')
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${RC_SECRET_KEY}` },
  })
  if (!res.ok) throw new Error(`RevenueCat returned ${res.status}`)
  const { subscriber } = (await res.json()) as SubscriberResponse

  const candidates: ActiveSubscription[] = []
  for (const [productId, sub] of Object.entries(subscriber.subscriptions ?? {})) {
    if (sub.refunded_at || !isActive(sub.expires_date)) continue
    const mapped = productToPlan(productId)
    if (mapped) candidates.push({ ...mapped, expiresAt: sub.expires_date, productId })
  }
  for (const [entitlementId, ent] of Object.entries(subscriber.entitlements ?? {})) {
    if (!isActive(ent.expires_date)) continue
    const mapped = productToPlan(ent.product_identifier) ??
      (isPlanId(entitlementId) && entitlementId !== 'open' ? { plan: entitlementId, term: 'monthly' as Term } : null)
    if (mapped) candidates.push({ ...mapped, expiresAt: ent.expires_date, productId: ent.product_identifier })
  }
  candidates.sort((a, b) => RANK[b.plan] - RANK[a.plan])
  return candidates[0] ?? null
}

export type RevenueCatEvent = {
  type: string
  app_user_id: string
  original_app_user_id?: string
  aliases?: string[]
  transferred_to?: string[]
  product_id?: string | null
  new_product_id?: string | null
  expiration_at_ms?: number | null
}

/** The RQ user ids an event is about. TRANSFER events name the receiving users separately. */
export function eventUserIds(event: RevenueCatEvent): string[] {
  const ids = new Set<string>([event.app_user_id, event.original_app_user_id ?? '', ...(event.aliases ?? [])])
  for (const id of event.transferred_to ?? []) ids.add(id)
  ids.delete('')
  // Anonymous RevenueCat ids are never RQ users.
  return [...ids].filter((id) => !id.startsWith('$RCAnonymousID'))
}

const ACTIVATING = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'NON_RENEWING_PURCHASE', 'PRODUCT_CHANGE'])

/** Without a secret key, read the plan straight from the event (less reliable than asking RevenueCat). */
export function subscriptionFromEvent(event: RevenueCatEvent): ActiveSubscription | null | undefined {
  if (event.type === 'EXPIRATION') return null
  if (!ACTIVATING.has(event.type)) return undefined // no change (e.g. CANCELLATION keeps access until expiry)
  const productId = event.new_product_id ?? event.product_id
  const mapped = productToPlan(productId)
  if (!mapped) return undefined
  return {
    ...mapped,
    productId: productId!,
    expiresAt: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
  }
}
