import { ErrorCode, Purchases, PurchasesError, type CustomerInfo, type Package } from '@revenuecat/purchases-js'
import { ENTITLEMENT_ID, describePeriod, type Billing, type Status } from './types'

/** RevenueCat Web Billing (Stripe) for the website and home-screen installs. */
export function webBilling(apiKey: string): Billing {
  let packages: Package[] = []
  const toStatus = (info: CustomerInfo): Status => ({
    premium: Boolean(info.entitlements.active[ENTITLEMENT_ID]),
    willRenew: Boolean(info.entitlements.active[ENTITLEMENT_ID]?.willRenew),
    managementUrl: info.managementURL,
  })
  const instance = () => Purchases.getSharedInstance()

  return {
    async start(userId) {
      if (!Purchases.isConfigured()) Purchases.configure({ apiKey, appUserId: userId })
      else await instance().changeUser(userId)
      const [offerings, info] = await Promise.all([instance().getOfferings(), instance().getCustomerInfo()])
      packages = offerings.current?.availablePackages ?? []
      const plans = packages.map((pkg) => ({
        id: pkg.identifier,
        title: pkg.webBillingProduct.title,
        description: pkg.webBillingProduct.description ?? undefined,
        price: pkg.webBillingProduct.price.formattedPrice,
        period: describePeriod(pkg.webBillingProduct.normalPeriodDuration),
      }))
      return { plans, status: toStatus(info) }
    },
    async status() {
      return toStatus(await instance().getCustomerInfo())
    },
    async purchase(planId) {
      const pkg = packages.find((p) => p.identifier === planId)
      if (!pkg) throw new Error('That plan is no longer available.')
      try {
        return toStatus((await instance().purchase({ rcPackage: pkg })).customerInfo)
      } catch (err) {
        if (err instanceof PurchasesError && err.errorCode === ErrorCode.UserCancelledError) return null
        throw err
      }
    },
    async restore() {
      // Web purchases are tied to the account, so "restore" is just a fresh look.
      return toStatus(await instance().getCustomerInfo())
    },
    async manage(managementUrl) {
      if (managementUrl) window.open(managementUrl, '_blank', 'noopener')
    },
  }
}
