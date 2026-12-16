// Stand-in for @revenuecat/purchases-js in the website build, which takes no payments.
// billing.tsx only touches the SDK when a RevenueCat key is set, and the site build has none.
export const ErrorCode = { UserCancelledError: -1 }
export class PurchasesError extends Error {
  errorCode = 0
}
export const Purchases = {
  configure() {
    throw new Error('Payments are not available on the RQ website.')
  },
}
