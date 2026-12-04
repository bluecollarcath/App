import { db } from './db.js'
import { fetchSubscriberFromRevenueCat } from './revenuecat.js'
import { isOwner } from './owner.js'

/** Local development only: treat every signed-in user as Premium. Ignored in production. */
const DEV_PREMIUM = process.env.DEV_PREMIUM === 'true' && process.env.NODE_ENV !== 'production'
if (DEV_PREMIUM) console.warn('DEV_PREMIUM is on: every signed-in user is treated as Premium.')

const cache = new Map<string, { premium: boolean; until: number }>()
const POSITIVE_TTL = 5 * 60_000
const NEGATIVE_TTL = 30_000

const upsert = db.prepare(`
  INSERT INTO subscriptions (user_id, premium, entitlement, expires_at, updated_at)
  VALUES (?, 1, 'premium', ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET premium = 1, expires_at = excluded.expires_at, updated_at = excluded.updated_at
`)

/**
 * Whether a user currently has Premium. Trusts the webhook-maintained subscriptions table first;
 * if that says no (e.g. the webhook hasn't arrived yet right after a purchase), asks RevenueCat's
 * REST API directly. Results are cached briefly.
 */
export async function hasPremium(userId: string): Promise<boolean> {
  if (DEV_PREMIUM || isOwner(userId)) return true
  const hit = cache.get(userId)
  if (hit && hit.until > Date.now()) return hit.premium

  const row = db.prepare('SELECT premium, expires_at AS expiresAt FROM subscriptions WHERE user_id = ?').get(userId) as
    | { premium: number; expiresAt: string | null }
    | undefined
  let premium = Boolean(row?.premium) && (!row?.expiresAt || Date.parse(row.expiresAt) > Date.now())

  if (!premium) {
    const remote = await fetchSubscriberFromRevenueCat(userId).catch(() => null)
    if (remote?.premium) {
      premium = true
      upsert.run(userId, remote.expiresAt)
    }
  }
  cache.set(userId, { premium, until: Date.now() + (premium ? POSITIVE_TTL : NEGATIVE_TTL) })
  return premium
}

/** Forget a cached answer (after a webhook changes the user's subscription). */
export const clearEntitlementCache = (userId: string) => cache.delete(userId)
