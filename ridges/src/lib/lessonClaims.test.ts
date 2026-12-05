/**
 * Numbers quoted in lesson text, re-derived with the calculators. If a lesson or a calculator
 * changes, these fail until the two agree again.
 */
import { describe, expect, it } from 'vitest'
import { minimumPayment, simulatePayoff } from './finance'
import { floatEdge, headStart, inTodaysDollars, leverage, trueApr, zeroArbitrage } from './calculators'

describe('“The traps that eat people alive”: $5,000 at 24% APR', () => {
  it('minimum payments take ~19 years and ~$13,900', () => {
    const r = simulatePayoff(5_000, 24, minimumPayment)
    expect(Math.floor(r.months / 12)).toBe(19)
    expect(r.totalPaid).toBeGreaterThan(13_850)
    expect(r.totalPaid).toBeLessThan(13_950)
  })
  it('$100/month never pays it off', () => {
    expect(simulatePayoff(5_000, 24, () => 100).months).toBe(Infinity)
  })
  it('$300/month takes ~21 months and ~$6,140', () => {
    const r = simulatePayoff(5_000, 24, () => 300)
    expect(r.months).toBe(21)
    expect(Math.abs(r.totalPaid - 6_140)).toBeLessThan(10)
  })
})

describe('“How leverage kills”: $10K cash + $10K borrowed at 8%', () => {
  const r = leverage({ cash: 10_000, borrowed: 10_000, ratePct: 8 })
  it('+15% makes $2,200 (22%)', () => expect(r.returnOnCash(15)).toBeCloseTo(22, 6))
  it('−15% loses $3,800 (38%)', () => expect(r.returnOnCash(-15)).toBeCloseTo(-38, 6))
})

describe('“Modern usury in disguise” APRs', () => {
  it('payday loan, $15 per $100 for two weeks ≈ 391%', () =>
    expect(Math.round(trueApr({ amount: 100, fee: 15, days: 14, rollovers: 0 }).apr)).toBe(391))
  it('title loan, 25% for a month ≈ 300%', () => {
    const apr = trueApr({ amount: 100, fee: 25, days: 30, rollovers: 0 }).apr
    expect(apr).toBeGreaterThan(295)
    expect(apr).toBeLessThan(310)
  })
  it('$5 on $100 for 7 days ≈ 261%', () => expect(Math.round(trueApr({ amount: 100, fee: 5, days: 7, rollovers: 0 }).apr)).toBe(261))
  it('quiz: $30 on $200 for 14 days ≈ 390%', () => {
    expect(Math.round(trueApr({ amount: 200, fee: 30, days: 14, rollovers: 0 }).apr)).toBe(391)
  })
})

describe('“0% APR” quiz: $6,000, 3% fee, 15 months', () => {
  it('needs ≈ $412/month', () => expect(Math.round((6_000 * 1.03) / 15)).toBe(412))
})

describe('“Head-start accounts”: $100/month from birth at 7%', () => {
  const v = headStart(0, 100, 0, 18, 7, 65)
  it('≈ $43,000 at 18', () => expect(Math.round(v[18] / 1_000)).toBe(43))
  it('≈ $1.1 million at 65', () => expect(Math.round(v[65] / 100_000)).toBe(11))
  it('≈ $168,000 in today’s dollars at 3% inflation', () =>
    expect(Math.round(inTodaysDollars(v[65], 65, 3) / 1_000)).toBe(168))
})

describe('“The paycheck-to-HYSA system”: $3,000/month on a 2% card, 4% savings', () => {
  const r = floatEdge({ monthlySpend: 3_000, cycleDays: 30, graceDays: 25, apyPct: 4, rewardsPct: 2 })
  it('floats ~40 days on average', () => expect(r.avgFloatDays).toBe(40))
  it('≈ $3,945 extra in savings', () => expect(Math.round(r.avgFloatBalance)).toBe(3_945))
  it('≈ $158/yr float interest', () => expect(Math.round(r.interest)).toBe(158))
  it('$720/yr rewards', () => expect(r.rewards).toBe(720))
  it('≈ $1,000/yr total with a $3,000 checking balance moved to savings ($120)', () => {
    const total = r.interest + r.rewards + 3_000 * 0.04
    expect(Math.abs(total - 1_000)).toBeLessThan(5)
  })
})

describe('“Credit card arbitrage”', () => {
  it('$1,000/month for 15 months at 0%, cash at 4% ≈ $400, ≈ $312 after 22% tax', () => {
    let interest = 0
    for (let m = 1; m <= 15; m++) interest += 1_000 * m * (0.04 / 12)
    expect(Math.round(interest)).toBe(400)
    expect(Math.round(interest * 0.78)).toBe(312)
  })
  it('$10,000 balance transfer, 15 months, 3% fee: ≈ $500 interest, ≈ $90 left', () => {
    const r = zeroArbitrage({ amount: 10_000, promoMonths: 15, feePct: 3, apyPct: 4, taxPct: 22 })
    expect(Math.round(r.lump)).toBe(500)
    expect(Math.round(r.lump * 0.78)).toBe(390)
    expect(Math.round(r.netLump)).toBe(90)
  })
})
