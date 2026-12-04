import { describe, expect, it } from 'vitest'
import { minimumPayment, simulatePayoff, simulateTransfer } from './finance'

/** Standard amortization formula: the fixed payment that clears `principal` in `n` months. */
const amortizedPayment = (principal: number, aprPct: number, n: number) => {
  const r = aprPct / 100 / 12
  return (principal * r) / (1 - Math.pow(1 + r, -n))
}

describe('simulatePayoff', () => {
  it('matches the amortization formula (independent check)', () => {
    const pay = amortizedPayment(10_000, 12, 36) // ≈ $332.14
    const r = simulatePayoff(10_000, 12, () => pay)
    expect(r.months).toBe(36)
    expect(r.interest).toBeCloseTo(pay * 36 - 10_000, 2)
    expect(r.totalPaid).toBeCloseTo(pay * 36, 2)
  })

  it('pays nothing extra at 0% APR', () => {
    const r = simulatePayoff(1_200, 0, () => 100)
    expect(r).toEqual({ months: 12, interest: 0, totalPaid: 1_200 })
  })

  it('reports "never" when the payment only covers interest', () => {
    // $5,000 at 24% accrues exactly $100 the first month.
    const r = simulatePayoff(5_000, 24, () => 100)
    expect(r.months).toBe(Infinity)
    expect(r.interest).toBe(Infinity)
  })

  it('reports "never" when the payment is below the interest', () => {
    expect(simulatePayoff(5_000, 24, () => 50).months).toBe(Infinity)
  })

  it('handles a final partial payment without overpaying', () => {
    const r = simulatePayoff(250, 0, () => 100)
    expect(r.months).toBe(3)
    expect(r.totalPaid).toBe(250)
  })

  it('treats a zero balance as already paid', () => {
    expect(simulatePayoff(0, 24, () => 100)).toEqual({ months: 0, interest: 0, totalPaid: 0 })
  })
})

describe('minimumPayment', () => {
  it('is 1% of the balance plus interest, with a $25 floor', () => {
    expect(minimumPayment(5_000, 100)).toBe(150)
    expect(minimumPayment(500, 10)).toBe(25)
  })
})

describe('simulateTransfer', () => {
  it('costs only the fee when paid off inside the promo', () => {
    // $6,000 + 3% fee = $6,180, and 15 × $412 = $6,180 exactly.
    const r = simulateTransfer(6_000, 3, 15, 24, 412)
    expect(r.months).toBe(15)
    expect(r.interest).toBeCloseTo(180, 6)
  })

  it('charges the regular APR on whatever is left when the promo ends', () => {
    // 15 × $400 = $6,000 paid, $180 left; one month at 2% adds $3.60.
    const r = simulateTransfer(6_000, 3, 15, 24, 400)
    expect(r.months).toBe(16)
    expect(r.interest).toBeCloseTo(183.6, 6)
  })

  it('reports "never" if the payment can’t cover post-promo interest', () => {
    expect(simulateTransfer(10_000, 3, 1, 24, 100).months).toBe(Infinity)
  })
})
