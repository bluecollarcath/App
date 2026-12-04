import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { platform } from './platform'
import type { Billing, Plan, Status } from './billing/types'

/**
 * RevenueCat public keys. The website uses Web Billing (Stripe); the store apps must use Apple's and
 * Google's own billing, which RevenueCat wraps. All three unlock the same "premium" entitlement, and
 * the server learns about every purchase through the same webhook.
 */
const KEYS = {
  web: import.meta.env.VITE_REVENUECAT_API_KEY as string | undefined,
  ios: import.meta.env.VITE_REVENUECAT_IOS_KEY as string | undefined,
  android: import.meta.env.VITE_REVENUECAT_ANDROID_KEY as string | undefined,
}
const API_KEY = KEYS[platform]
/** Local-dev escape hatch to preview premium content without RevenueCat. Ignored in production builds. */
const DEV_PREMIUM = import.meta.env.DEV && import.meta.env.VITE_DEV_PREMIUM === 'true'

async function loadBilling(): Promise<Billing> {
  if (platform === 'web') return (await import('./billing/web')).webBilling(API_KEY!)
  return (await import('./billing/native')).nativeBilling(API_KEY!)
}

type SubscriptionContextValue = {
  premium: boolean
  loading: boolean
  configured: boolean
  plans: Plan[]
  managementUrl: string | null
  /** Active premium entitlement that will auto-renew (so the customer will be charged again). */
  willRenew: boolean
  /** Resolves false if the customer cancelled. */
  purchase: (planId: string) => Promise<boolean>
  restore: () => Promise<boolean>
  manage: () => Promise<void>
  refresh: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null)
const NONE: Status = { premium: false, willRenew: false, managementUrl: null }

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [status, setStatus] = useState<Status>(NONE)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(false)
  const billing = useRef<Billing | null>(null)
  const configured = Boolean(API_KEY)

  useEffect(() => {
    let cancelled = false
    if (!configured || !user) {
      setStatus(NONE)
      setPlans([])
      return
    }
    setLoading(true)
    ;(async () => {
      try {
        billing.current ??= await loadBilling()
        const result = await billing.current.start(user.id)
        if (cancelled) return
        setPlans(result.plans)
        setStatus(result.status)
      } catch {
        // RevenueCat unreachable/misconfigured — free tier still works
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [configured, user])

  const refresh = useCallback(async () => {
    if (!billing.current || !user) return
    try {
      setStatus(await billing.current.status())
    } catch {
      // network hiccup — keep the last known status rather than locking the user out
    }
  }, [user])

  const purchase = useCallback(async (planId: string) => {
    if (!billing.current) throw new Error('Purchases are still loading. Please try again.')
    const result = await billing.current.purchase(planId)
    if (result) setStatus(result)
    return result !== null
  }, [])

  const restore = useCallback(async () => {
    if (!billing.current) throw new Error('Purchases are still loading. Please try again.')
    const result = await billing.current.restore()
    setStatus(result)
    return result.premium
  }, [])

  const manage = useCallback(async () => {
    await billing.current?.manage(status.managementUrl)
  }, [status.managementUrl])

  return (
    <SubscriptionContext.Provider
      value={{
        premium: status.premium || DEV_PREMIUM || user?.role === 'owner',
        willRenew: status.willRenew,
        managementUrl: status.managementUrl,
        loading,
        configured,
        plans,
        purchase,
        restore,
        manage,
        refresh,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSubscription() {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider')
  return ctx
}
