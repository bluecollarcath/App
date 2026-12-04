/**
 * Pure math behind the calculators. The screens only collect inputs and display these results,
 * so everything here is covered by calculators.test.ts.
 */

// ───────────────────────────── Float
export function floatEdge(i: { monthlySpend: number; cycleDays: number; graceDays: number; apyPct: number; rewardsPct: number }) {
  const annualSpend = i.monthlySpend * 12
  /** Spending spread evenly through a cycle waits half a cycle to be billed, then the grace period. */
  const avgFloatDays = i.cycleDays / 2 + i.graceDays
  const avgFloatBalance = (annualSpend * avgFloatDays) / 365
  const interest = avgFloatBalance * (i.apyPct / 100)
  const rewards = annualSpend * (i.rewardsPct / 100)
  return {
    annualSpend,
    minFloatDays: i.graceDays,
    avgFloatDays,
    maxFloatDays: i.cycleDays + i.graceDays,
    avgFloatBalance,
    interest,
    rewards,
    total: interest + rewards,
  }
}

// ───────────────────────────── Utilization
export type CardInput = { id: number; name: string; limit: number; balance: number }

export function utilizationPlan(cards: CardInput[], targetPct: number, azeo: boolean) {
  const totalLimit = cards.reduce((s, c) => s + c.limit, 0)
  const totalBalance = cards.reduce((s, c) => s + c.balance, 0)
  // AZEO: keep a small balance (~2% of the limit, at least $10, never more than what's there)
  // on the card with the largest limit; pay every other card to zero.
  const azeoCard = [...cards].sort((a, b) => b.limit - a.limit)[0]
  const plan = cards.map((c) => {
    const report = azeo
      ? c.id === azeoCard?.id
        ? Math.min(c.balance, Math.max(10, Math.round(c.limit * 0.02)))
        : 0
      : Math.min(c.balance, Math.floor((c.limit * targetPct) / 100))
    return { ...c, report, pay: Math.max(0, c.balance - report) }
  })
  const totalPay = plan.reduce((s, p) => s + p.pay, 0)
  return {
    plan,
    totalLimit,
    totalBalance,
    totalPay,
    utilizationNow: totalLimit ? (totalBalance / totalLimit) * 100 : 0,
    utilizationAfter: totalLimit ? ((totalBalance - totalPay) / totalLimit) * 100 : 0,
  }
}

// ───────────────────────────── Rewards
export const rewardCategories = ['Groceries', 'Dining', 'Gas', 'Travel', 'Online shopping', 'Everything else'] as const
export type RewardCategory = (typeof rewardCategories)[number]
export type RewardCard = { name: string; fee: number; rates: Record<RewardCategory, number> }

/** Annual net value (rewards minus annual fees) of card A, card B, and using the best card per category. */
export function rewardsValue(monthlySpend: Record<RewardCategory, number>, a: RewardCard, b: RewardCard) {
  const annual = (rate: (c: RewardCategory) => number) =>
    rewardCategories.reduce((s, c) => s + monthlySpend[c] * 12 * (rate(c) / 100), 0)
  return {
    a: annual((c) => a.rates[c]) - a.fee,
    b: annual((c) => b.rates[c]) - b.fee,
    combo: annual((c) => Math.max(a.rates[c], b.rates[c])) - a.fee - b.fee,
  }
}

// ───────────────────────────── 0% arbitrage
/**
 * Spending put on a 0% card while the cash sits in savings.
 * `even`: the savings are drawn down in equal monthly payments. `lump`: everything stays in
 * savings and the card is paid off at the end of the promo. Net figures are after tax and fee.
 */
export function zeroArbitrage(i: { amount: number; promoMonths: number; feePct: number; apyPct: number; taxPct: number }) {
  let even = 0
  for (let m = 0; m < i.promoMonths; m++) even += i.amount * (1 - m / i.promoMonths) * (i.apyPct / 100 / 12)
  const lump = i.amount * (i.apyPct / 100) * (i.promoMonths / 12)
  const fee = i.amount * (i.feePct / 100)
  const net = (x: number) => x * (1 - i.taxPct / 100) - fee
  return { even, lump, fee, netEven: net(even), netLump: net(lump) }
}

// ───────────────────────────── Leverage spread
/** One-year return on your own cash when part of an investment is borrowed. */
export function leverage(i: { cash: number; borrowed: number; ratePct: number }) {
  const total = i.cash + i.borrowed
  const interest = i.borrowed * (i.ratePct / 100)
  /** Return on your cash (%) if the whole asset returns `assetPct`. */
  const returnOnCash = (assetPct: number) => (((total * assetPct) / 100 - interest) / Math.max(1, i.cash)) * 100
  return {
    total,
    interest,
    returnOnCash,
    /** Asset return needed just to cover interest. */
    breakevenPct: total ? (interest / total) * 100 : 0,
    /** Asset return at which your whole cash stake is gone. */
    wipeoutPct: total ? ((interest - i.cash) / total) * 100 : 0,
  }
}

// ───────────────────────────── True APR
export function trueApr(i: { amount: number; fee: number; days: number; rollovers: number }) {
  const apr = i.amount > 0 && i.days > 0 ? (i.fee / i.amount) * (365 / i.days) * 100 : NaN
  return { apr, totalFees: i.fee * (1 + i.rollovers), totalDays: i.days * (1 + i.rollovers) }
}

// ───────────────────────────── Head Start
/**
 * Account value at each birthday from `startAge + 1` to `toAge`, contributing `monthly` until
 * `stopAge` and compounding monthly at `ratePct` a year.
 */
export function headStart(initial: number, monthly: number, startAge: number, stopAge: number, ratePct: number, toAge: number) {
  const r = ratePct / 100 / 12
  const values: Record<number, number> = {}
  let v = initial
  for (let age = startAge; age < toAge; age++) {
    for (let m = 0; m < 12; m++) v = v * (1 + r) + (age < stopAge ? monthly : 0)
    values[age + 1] = v
  }
  return values
}

/** Converts a future amount to today's dollars. */
export const inTodaysDollars = (amount: number, years: number, inflationPct: number) => amount / Math.pow(1 + inflationPct / 100, years)
