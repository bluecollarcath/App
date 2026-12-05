export type Question = { id: string; q: string; good: boolean; weight: 'blocker' | 'major' | 'minor'; why: string }

/** `good` is the answer (yes=true / no=false) that indicates readiness. */
export const readinessQuestions: Question[] = [
  { id: 'carry', q: 'Do you currently carry a credit card balance from month to month?', good: false, weight: 'blocker', why: 'Carrying a balance means interest is already wiping out any rewards. Paying it off comes first.' },
  { id: 'late', q: 'Have you paid any bill 30+ days late in the past 12 months?', good: false, weight: 'blocker', why: 'Late payments hurt your score the most. Set up autopay on everything before adding new accounts.' },
  { id: 'highdebt', q: 'Do you have other debt above ~10% interest (personal loans, payday, buy-now-pay-later)?', good: false, weight: 'blocker', why: 'High-interest debt is a guaranteed loss larger than any strategy’s gain.' },
  { id: 'cushion1', q: 'Do you have at least one month of essential expenses in cash?', good: true, weight: 'major', why: 'Without a cushion, any surprise lands on a credit card at 20%+.' },
  { id: 'impulse', q: 'Would you spend noticeably more with a credit card than with a debit card?', good: false, weight: 'major', why: 'If the card changes your spending, it costs more than it earns. Use debit until that changes.' },
  { id: 'track', q: 'Do you know roughly where your money goes each month?', good: true, weight: 'major', why: 'You can’t optimize what you don’t track.' },
  { id: 'cushion3', q: 'Do you have 3–6 months of expenses saved?', good: true, weight: 'minor', why: 'A full cushion is what makes investment debt survivable.' },
  { id: 'income', q: 'Is your income fairly stable and predictable?', good: true, weight: 'minor', why: 'Leverage needs steady cash flow to cover payments in bad months.' },
  { id: 'match', q: 'If your employer offers a retirement match, are you getting all of it? (Answer yes if no match is offered.)', good: true, weight: 'minor', why: 'A match is an instant, risk-free return. Capture it before taking on risk elsewhere.' },
]

export type Stage = 1 | 2 | 3

export const stages: Record<Stage, { name: string; headline: string; body: string; focus: string[] }> = {
  1: {
    name: 'Build the Floor',
    headline: 'Lock in safety first — that’s what the wealthy did before leveraging.',
    body: 'Right now, credit and debt strategies would likely cost you more than they earn. Your fastest path to wealth is wiping out expensive debt, building a starter cushion, and getting every payment on autopay.',
    focus: ['mindset', 'usury', 'guardrails', 'credit-score'],
  },
  2: {
    name: 'Card Optimizer',
    headline: 'You’re ready to make credit cards pay you.',
    body: 'Use cards for float, rewards and 0% arbitrage, engineer your credit score, and capture tax-advantaged free money. Hold off on investment debt until your cushion is 3–6 months and income is steady.',
    focus: ['credit-cards', 'arbitrage', 'credit-score', 'taxes', 'generational'],
  },
  3: {
    name: 'Leverage Ready',
    headline: 'Your foundation can support other people’s money.',
    body: 'You have the cushion, habits and cash flow to start using OPM carefully: 0% offers, real estate, and eventually borrowing against assets. Keep your personal leverage rules written down.',
    focus: ['opm', 'taxes', 'generational', 'guardrails'],
  },
}

export function scoreReadiness(answers: Record<string, boolean>): { stage: Stage; issues: Question[] } {
  const issues = readinessQuestions.filter((q) => q.id in answers && answers[q.id] !== q.good)
  if (issues.some((i) => i.weight === 'blocker' || i.weight === 'major')) return { stage: 1, issues }
  if (issues.length > 0) return { stage: 2, issues }
  return { stage: 3, issues }
}
