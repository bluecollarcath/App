export type PayoffResult = { months: number; interest: number; totalPaid: number }

/**
 * Simulate paying down a balance with monthly compounding.
 * `payment(balance, interestThisMonth)` returns the payment for the month.
 * Returns months = Infinity if the balance never reaches zero within `cap` months.
 */
export function simulatePayoff(
  balance: number,
  aprPct: number,
  payment: (balance: number, interest: number) => number,
  cap = 600,
): PayoffResult {
  const r = aprPct / 100 / 12
  let b = balance
  let interest = 0
  let paid = 0
  let m = 0
  while (b > 0.005 && m < cap) {
    const i = b * r
    const pay = Math.min(payment(b, i), b + i)
    if (pay <= i && pay < b + i) return { months: Infinity, interest: Infinity, totalPaid: Infinity }
    interest += i
    paid += pay
    b = b + i - pay
    m++
  }
  if (b > 0.005) return { months: Infinity, interest: Infinity, totalPaid: Infinity }
  return { months: m, interest, totalPaid: paid }
}

/** Typical issuer minimum: 1% of balance + interest, with a $25 floor. */
export const minimumPayment = (b: number, i: number) => Math.max(25, b * 0.01 + i)

/** Balance transfer: promo months at 0% on (balance + fee), then the regular APR on what remains. */
export function simulateTransfer(balance: number, feePct: number, promoMonths: number, postApr: number, monthly: number): PayoffResult {
  let b = balance * (1 + feePct / 100)
  let paid = 0
  let m = 0
  while (b > 0.005 && m < promoMonths) {
    const pay = Math.min(monthly, b)
    b -= pay
    paid += pay
    m++
  }
  const fee = balance * (feePct / 100)
  if (b <= 0.005) return { months: m, interest: fee, totalPaid: paid }
  const rest = simulatePayoff(b, postApr, () => monthly)
  return {
    months: m + rest.months,
    interest: fee + rest.interest,
    totalPaid: paid + rest.totalPaid,
  }
}
