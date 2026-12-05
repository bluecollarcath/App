import type { Request } from 'express'
import { db } from './db.js'

const RC_SECRET_KEY = process.env.REVENUECAT_SECRET_KEY
const RC_WEBHOOK_SECRET = process.env.REVENUECAT_WEBHOOK_SECRET
// The dashboard's entitlement is `ridges_premium`; the env value and `premium` are also accepted.
const PREMIUM_ENTITLEMENTS = [...new Set([process.env.REVENUECAT_ENTITLEMENT_ID, 'ridges_premium', 'premium'].filter(Boolean))] as string[]
const PREMIUM_ENTITLEMENT = PREMIUM_ENTITLEMENTS[0]

export function verifyWebhookAuth(req: Request): boolean {
  // Unset secret: accept in local dev only, never in production.
  if (!RC_WEBHOOK_SECRET) return process.env.NODE_ENV !== 'production'
  // RevenueCat sends the dashboard's Authorization value as-is; accept it with or without "Bearer ".
  const header = (req.headers.authorization ?? '').trim()
  const token = header.replace(/^Bearer\s+/i, '')
  return token === RC_WEBHOOK_SECRET.trim()
}

type RevenueCatEvent = {
  type: string
  app_user_id: string
  entitlement_ids?: string[]
  expiration_at_ms?: number | null
}

const ACTIVATING_EVENTS = new Set([
  'INITIAL_PURCHASE',
  'RENEWAL',
  'PRODUCT_CHANGE',
  'UNCANCELLATION',
  'NON_RENEWING_PURCHASE',
  'TRANSFER',
])
const DEACTIVATING_EVENTS = new Set(['EXPIRATION'])

const upsertSubscription = db.prepare(`
  INSERT INTO subscriptions (user_id, premium, entitlement, expires_at, updated_at)
  VALUES (@userId, @premium, @entitlement, @expiresAt, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET
    premium = excluded.premium,
    entitlement = excluded.entitlement,
    expires_at = excluded.expires_at,
    updated_at = excluded.updated_at
`)

export function applyRevenueCatEvent(event: RevenueCatEvent) {
  const hasPremiumEntitlement = !event.entitlement_ids || event.entitlement_ids.some((id) => PREMIUM_ENTITLEMENTS.includes(id))
  if (!hasPremiumEntitlement) return

  if (ACTIVATING_EVENTS.has(event.type)) {
    upsertSubscription.run({
      userId: event.app_user_id,
      premium: 1,
      entitlement: PREMIUM_ENTITLEMENT,
      expiresAt: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
    })
  } else if (DEACTIVATING_EVENTS.has(event.type)) {
    upsertSubscription.run({
      userId: event.app_user_id,
      premium: 0,
      entitlement: PREMIUM_ENTITLEMENT,
      expiresAt: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
    })
  }
  // CANCELLATION only turns off auto-renew; the entitlement stays active until expiration, so no change here.
}

export async function fetchSubscriberFromRevenueCat(appUserId: string) {
  if (!RC_SECRET_KEY) return null
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${RC_SECRET_KEY}` },
  })
  if (!res.ok) return null
  const data = (await res.json()) as {
    subscriber: { entitlements: Record<string, { expires_date: string | null }> }
  }
  const entitlement = PREMIUM_ENTITLEMENTS.map((id) => data.subscriber.entitlements[id]).find(Boolean)
  if (!entitlement) return { premium: false, expiresAt: null }
  const active = !entitlement.expires_date || new Date(entitlement.expires_date) > new Date()
  return { premium: active, expiresAt: entitlement.expires_date }
}

export function getLocalSubscription(userId: string) {
  const row = db
    .prepare('SELECT premium, expires_at as expiresAt FROM subscriptions WHERE user_id = ?')
    .get(userId) as { premium: number; expiresAt: string | null } | undefined
  return { premium: Boolean(row?.premium), expiresAt: row?.expiresAt ?? null }
}

/**
 * True if RevenueCat reports a subscription that is still set to renew. Used to stop an account
 * from being deleted while the customer would keep being billed. Returns null when it can't tell
 * (no secret key configured, or RevenueCat unreachable).
 */
export async function hasRenewingSubscription(appUserId: string): Promise<boolean | null> {
  if (!RC_SECRET_KEY) return null
  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
      headers: { Authorization: `Bearer ${RC_SECRET_KEY}` },
    })
    if (res.status === 404) return false
    if (!res.ok) return null
    const data = (await res.json()) as {
      subscriber: { subscriptions: Record<string, { expires_date: string | null; unsubscribe_detected_at: string | null }> }
    }
    const now = Date.now()
    return Object.values(data.subscriber.subscriptions ?? {}).some(
      (s) => !s.unsubscribe_detected_at && (!s.expires_date || Date.parse(s.expires_date) > now),
    )
  } catch {
    return null
  }
}

/** Removes the customer's record from RevenueCat (data deletion). Best effort. */
export async function deleteRevenueCatCustomer(appUserId: string) {
  if (!RC_SECRET_KEY) return
  try {
    await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${RC_SECRET_KEY}` },
    })
  } catch (err) {
    console.error('RevenueCat customer deletion failed', err)
  }
}
