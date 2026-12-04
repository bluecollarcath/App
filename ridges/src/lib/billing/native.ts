import { Purchases, PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from '@revenuecat/purchases-capacitor'
import { platform } from '../platform'
import { ENTITLEMENT_ID, describePeriod, type Billing, type Status } from './types'

/** RevenueCat native SDK: Apple in-app purchase on iOS, Google Play Billing on Android. */
export function nativeBilling(apiKey: string): Billing {
  let packages: PurchasesPackage[] = []
  const toStatus = (info: CustomerInfo): Status => ({
    premium: Boolean(info.entitlements.active[ENTITLEMENT_ID]),
    willRenew: Boolean(info.entitlements.active[ENTITLEMENT_ID]?.willRenew),
    managementUrl: info.managementURL,
  })

  return {
    async start(userId) {
      const { isConfigured } = await Purchases.isConfigured()
      if (!isConfigured) await Purchases.configure({ apiKey, appUserID: userId })
      else await Purchases.logIn({ appUserID: userId })
      const [offerings, { customerInfo }] = await Promise.all([Purchases.getOfferings(), Purchases.getCustomerInfo()])
      packages = offerings.current?.availablePackages ?? []
      const plans = packages.map((pkg) => ({
        id: pkg.identifier,
        title: pkg.product.title,
        description: pkg.product.description || undefined,
        price: pkg.product.priceString,
        period: describePeriod(pkg.product.subscriptionPeriod),
      }))
      return { plans, status: toStatus(customerInfo) }
    },
    async status() {
      return toStatus((await Purchases.getCustomerInfo()).customerInfo)
    },
    async purchase(planId) {
      const pkg = packages.find((p) => p.identifier === planId)
      if (!pkg) throw new Error('That plan is no longer available.')
      try {
        return toStatus((await Purchases.purchasePackage({ aPackage: pkg })).customerInfo)
      } catch (err) {
        const e = err as { code?: string; userCancelled?: boolean }
        if (e.userCancelled || e.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return null
        throw err
      }
    },
    async restore() {
      return toStatus((await Purchases.restorePurchases()).customerInfo)
    },
    async manage(managementUrl) {
      // RevenueCat gives the store's own subscriptions page; fall back to it if there isn't one yet.
      const fallback =
        platform === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions'
      window.open(managementUrl ?? fallback, '_blank')
    },
  }
}
