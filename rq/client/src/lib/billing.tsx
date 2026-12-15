import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ErrorCode, Purchases, PurchasesError, type Package } from '@revenuecat/purchases-js'
import { api, type Account, type PlanId, type Term } from './api'
import { useAuth } from './auth'

// RevenueCat Web Billing public API key. Without it, paid plans can't be bought here.
const RC_API_KEY = import.meta.env.VITE_REVENUECAT_API_KEY as string | undefined

const PAID: PlanId[] = ['chambers', 'review', 'practice']

/** Same convention as the server: rq_<plan>_<monthly|yearly>; "year"/"annual" means yearly. */
export function productToPlan(productId: string): { plan: PlanId; term: Term } | null {
  const id = productId.toLowerCase()
  const plan = PAID.find((p) => id.includes(p))
  return plan ? { plan, term: /year|annual|p1y/.test(id) ? 'yearly' : 'monthly' } : null
}

type BillingContextValue = {
  /** True when the server takes paid plans from RevenueCat. */
  live: boolean
  /** True when this build has a RevenueCat key and the SDK is ready. */
  ready: boolean
  packageFor: (plan: PlanId, term: Term) => Package | null
  priceFor: (plan: PlanId, term: Term) => string | null
  managementURL: string | null
  /** Opens checkout. Resolves to false if the customer closed it. */
  purchase: (plan: PlanId, term: Term) => Promise<boolean>
}

const BillingContext = createContext<BillingContextValue | null>(null)

export function BillingProvider({ children }: { children: ReactNode }) {
  const { account, setAccount } = useAuth()
  const [live, setLive] = useState(false)
  const [packages, setPackages] = useState<Package[]>([])
  const [managementURL, setManagementURL] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    api<{ billing: string }>('/plans').then((r) => setLive(r.billing === 'live')).catch(() => {})
  }, [])

  const accountId = account?.id
  useEffect(() => {
    let cancelled = false
    setReady(false)
    setPackages([])
    setManagementURL(null)
    if (!live || !RC_API_KEY || !accountId) return
    ;(async () => {
      try {
        if (!Purchases.isConfigured()) Purchases.configure({ apiKey: RC_API_KEY, appUserId: accountId })
        else await Purchases.getSharedInstance().changeUser(accountId)
        const rc = Purchases.getSharedInstance()
        const [offerings, info] = await Promise.all([rc.getOfferings(), rc.getCustomerInfo()])
        if (cancelled) return
        // Prefer the current offering; fall back to every offering so packages can live anywhere.
        const all = offerings.current
          ? offerings.current.availablePackages
          : Object.values(offerings.all).flatMap((o) => o.availablePackages)
        setPackages(all)
        setManagementURL(info.managementURL)
        setReady(true)
        // Make sure the server agrees with RevenueCat (e.g. after a missed webhook).
        const r = await api<{ account: Account }>('/billing/sync', { method: 'POST' }).catch(() => null)
        if (r && !cancelled) setAccount(r.account)
      } catch (err) {
        console.warn('RevenueCat is unavailable', err)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [live, accountId, setAccount])

  const packageFor = useCallback(
    (plan: PlanId, term: Term) =>
      packages.find((p) => {
        const m = productToPlan(p.product.identifier)
        return m?.plan === plan && m.term === term
      }) ?? null,
    [packages],
  )

  const priceFor = useCallback(
    (plan: PlanId, term: Term) => packageFor(plan, term)?.product.price.formattedPrice ?? null,
    [packageFor],
  )

  const purchase = useCallback(
    async (plan: PlanId, term: Term) => {
      const pkg = packageFor(plan, term)
      if (!pkg) throw new Error('This plan is not available for checkout yet.')
      try {
        const result = await Purchases.getSharedInstance().purchase({ rcPackage: pkg, customerEmail: account?.email })
        setManagementURL(result.customerInfo.managementURL)
      } catch (err) {
        if (err instanceof PurchasesError && err.errorCode === ErrorCode.UserCancelledError) return false
        throw err
      }
      // The server checks with RevenueCat itself; the webhook will also arrive.
      for (let attempt = 0; attempt < 4; attempt++) {
        const r = await api<{ account: Account }>('/billing/sync', { method: 'POST' }).catch(() => null)
        if (r) {
          setAccount(r.account)
          if (r.account.plan === plan) break
        }
        await new Promise((ok) => setTimeout(ok, 1500))
      }
      return true
    },
    [packageFor, account?.email, setAccount],
  )

  return (
    <BillingContext.Provider value={{ live, ready, packageFor, priceFor, managementURL, purchase }}>
      {children}
    </BillingContext.Provider>
  )
}

export function useBilling() {
  const ctx = useContext(BillingContext)
  if (!ctx) throw new Error('useBilling must be used within BillingProvider')
  return ctx
}
