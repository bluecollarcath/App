/** A subscription plan, in the same shape whichever store sells it. */
export type Plan = {
  id: string
  title: string
  description?: string
  price: string
  /** e.g. "per month", from the store's billing period. */
  period?: string
}

export type Status = {
  premium: boolean
  /** Active premium that will auto-renew (so the customer will be charged again). */
  willRenew: boolean
  managementUrl: string | null
}

export interface Billing {
  /** Configure for this user (or switch to them) and return their plans and status. */
  start(userId: string): Promise<{ plans: Plan[]; status: Status }>
  status(): Promise<Status>
  /** Resolves null if the customer cancelled the purchase sheet. */
  purchase(planId: string): Promise<Status | null>
  restore(): Promise<Status>
  /** Opens the store's subscription management. */
  manage(managementUrl: string | null): Promise<void>
}

/** RevenueCat entitlement(s) that unlock Premium. The dashboard uses `ridges_premium`; `premium` is kept for safety. */
export const ENTITLEMENT_IDS = ['ridges_premium', 'premium']

/** The active Premium entitlement in a RevenueCat `entitlements.active` map, if any. */
export function activePremium<T>(active: Record<string, T>): T | undefined {
  for (const id of ENTITLEMENT_IDS) if (active[id]) return active[id]
  return undefined
}

/** ISO-8601 period (P1M, P1Y, P1W, P3M) to "per month" etc. */
export function describePeriod(iso: string | null | undefined): string | undefined {
  const m = iso?.match(/^P(\d+)([DWMY])$/)
  if (!m) return undefined
  const n = Number(m[1])
  const unit = { D: 'day', W: 'week', M: 'month', Y: 'year' }[m[2] as 'D' | 'W' | 'M' | 'Y']
  if (unit === 'week' && n === 1) return 'per week'
  if (unit === 'day' && n === 7) return 'per week'
  return n === 1 ? `per ${unit}` : `every ${n} ${unit}s`
}
