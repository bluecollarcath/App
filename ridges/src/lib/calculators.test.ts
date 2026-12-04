import { describe, expect, it } from 'vitest'
import { floatEdge, headStart, inTodaysDollars, leverage, rewardsValue, trueApr, utilizationPlan, zeroArbitrage } from './calculators'

describe('floatEdge', () => {
  const r = floatEdge({ monthlySpend: 2_500, cycleDays: 30, graceDays: 25, apyPct: 4, rewardsPct: 2 })
  it('computes float windows', () => {
    expect(r.minFloatDays).toBe(25)
    expect(r.avgFloatDays).toBe(40)
    expect(r.maxFloatDays).toBe(55)
  })
  it('computes cash kept working, interest and rewards', () => {
    expect(r.annualSpend).toBe(30_000)
    expect(r.avgFloatBalance).toBeCloseTo((30_000 * 40) / 365, 6) // ≈ $3,287.67
    expect(r.interest).toBeCloseTo(131.51, 2)
    expect(r.rewards).toBe(600)
    expect(r.total).toBeCloseTo(731.51, 2)
  })
})

describe('utilizationPlan', () => {
  const cards = [
    { id: 1, name: 'A', limit: 5_000, balance: 1_800 },
    { id: 2, name: 'B', limit: 3_000, balance: 400 },
  ]
  it('pays each card down to the target percentage', () => {
    const r = utilizationPlan(cards, 9, false)
    expect(r.plan.map((p) => [p.report, p.pay])).toEqual([
      [450, 1_350],
      [270, 130],
    ])
    expect(r.utilizationNow).toBeCloseTo(27.5, 6)
    expect(r.utilizationAfter).toBeCloseTo(9, 6)
  })
  it('never asks you to pay a card already under target', () => {
    const r = utilizationPlan([{ id: 1, name: 'A', limit: 10_000, balance: 100 }], 9, false)
    expect(r.plan[0]).toMatchObject({ report: 100, pay: 0 })
  })
  it('AZEO leaves a small balance on the largest-limit card and zeroes the rest', () => {
    const r = utilizationPlan(cards, 9, true)
    expect(r.plan.map((p) => [p.report, p.pay])).toEqual([
      [100, 1_700], // 2% of $5,000
      [0, 400],
    ])
  })
  it('handles no credit at all', () => {
    expect(utilizationPlan([], 9, false).utilizationNow).toBe(0)
  })
})

describe('rewardsValue', () => {
  const spend = { Groceries: 600, Dining: 300, Gas: 150, Travel: 100, 'Online shopping': 200, 'Everything else': 700 }
  const flat2 = { name: 'A', fee: 0, rates: { Groceries: 2, Dining: 2, Gas: 2, Travel: 2, 'Online shopping': 2, 'Everything else': 2 } }
  const category = { name: 'B', fee: 95, rates: { Groceries: 4, Dining: 4, Gas: 2, Travel: 2, 'Online shopping': 1, 'Everything else': 1 } }
  it('values each card and the best-of-both combo net of fees', () => {
    const r = rewardsValue(spend, flat2, category)
    expect(r.a).toBeCloseTo(492, 6) // $2,050/mo × 12 × 2%
    expect(r.b).toBeCloseTo(505, 6) // $50/mo rewards × 12 − $95
    expect(r.combo).toBeCloseTo(613, 6) // $59/mo × 12 − $95
  })
})

describe('zeroArbitrage', () => {
  it('computes interest for lump-sum and even paydown, after tax and fee', () => {
    const r = zeroArbitrage({ amount: 5_000, promoMonths: 15, feePct: 0, apyPct: 4, taxPct: 22 })
    expect(r.lump).toBeCloseTo(250, 6) // 5,000 × 4% × 15/12
    expect(r.even).toBeCloseTo(133.33, 2) // average balance is 8/15 of the amount
    expect(r.netLump).toBeCloseTo(195, 6)
    expect(r.netEven).toBeCloseTo(104, 2)
  })
  it('subtracts a transfer fee', () => {
    const r = zeroArbitrage({ amount: 5_000, promoMonths: 15, feePct: 3, apyPct: 4, taxPct: 0 })
    expect(r.fee).toBe(150)
    expect(r.netLump).toBeCloseTo(100, 6)
  })
})

describe('leverage', () => {
  const r = leverage({ cash: 10_000, borrowed: 10_000, ratePct: 8 })
  it('magnifies gains and losses on your cash', () => {
    expect(r.returnOnCash(15)).toBeCloseTo(22, 6) // +$2,200
    expect(r.returnOnCash(-15)).toBeCloseTo(-38, 6) // −$3,800
    expect(r.returnOnCash(0)).toBeCloseTo(-8, 6) // interest still owed
  })
  it('finds break-even and wipe-out returns', () => {
    expect(r.breakevenPct).toBeCloseTo(4, 6)
    expect(r.wipeoutPct).toBeCloseTo(-46, 6)
    expect(r.returnOnCash(r.breakevenPct)).toBeCloseTo(0, 6)
    expect(r.returnOnCash(r.wipeoutPct)).toBeCloseTo(-100, 6)
  })
  it('with no borrowing, return on cash equals the asset return', () => {
    const none = leverage({ cash: 10_000, borrowed: 0, ratePct: 8 })
    expect(none.returnOnCash(7)).toBeCloseTo(7, 6)
  })
})

describe('trueApr', () => {
  it('annualizes a fee', () => {
    expect(trueApr({ amount: 100, fee: 15, days: 14, rollovers: 0 }).apr).toBeCloseTo(391.07, 2)
  })
  it('adds up rollovers', () => {
    const r = trueApr({ amount: 300, fee: 45, days: 14, rollovers: 2 })
    expect(r.totalFees).toBe(135)
    expect(r.totalDays).toBe(42)
  })
  it('returns NaN rather than Infinity for impossible inputs', () => {
    expect(trueApr({ amount: 0, fee: 10, days: 14, rollovers: 0 }).apr).toBeNaN()
    expect(trueApr({ amount: 100, fee: 10, days: 0, rollovers: 0 }).apr).toBeNaN()
  })
})

describe('headStart', () => {
  it('matches the future-value-of-an-annuity formula (independent check)', () => {
    const r = 0.07 / 12
    const n = 18 * 12
    const expected = (100 * (Math.pow(1 + r, n) - 1)) / r
    expect(headStart(0, 100, 0, 18, 7, 18)[18]).toBeCloseTo(expected, 4)
  })
  it('stops contributions at stopAge and keeps compounding', () => {
    const v = headStart(0, 100, 0, 18, 7, 65)
    expect(v[65]).toBeCloseTo(v[18] * Math.pow(1 + 0.07 / 12, 47 * 12), 4)
  })
  it('grows a one-time gift with no contributions', () => {
    expect(headStart(1_000, 0, 0, 0, 12, 1)[1]).toBeCloseTo(1_000 * Math.pow(1.01, 12), 6)
  })
  it('converts to today’s dollars', () => {
    expect(inTodaysDollars(103, 1, 3)).toBeCloseTo(100, 6)
  })
})
