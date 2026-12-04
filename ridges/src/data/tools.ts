import { Baby, BadgePercent, CalendarClock, Percent, Scale, Gauge, Gift, TrendingDown, type LucideIcon } from 'lucide-react'

export type Tool = { id: string; name: string; blurb: string; icon: LucideIcon; stage: 1 | 2 | 3; free?: boolean }

export const tools: Tool[] = [
  { id: 'payoff', name: 'Debt Payoff', blurb: 'What a balance really costs — and how fast you can kill it.', icon: TrendingDown, stage: 1, free: true },
  { id: 'apr', name: 'True APR', blurb: 'Turn any “fee” into the real yearly interest rate.', icon: BadgePercent, stage: 1, free: true },
  { id: 'utilization', name: 'Utilization Planner', blurb: 'Exactly what to pay before each statement closes.', icon: Gauge, stage: 1, free: true },
  { id: 'float', name: 'Float Calculator', blurb: 'Earn interest on your cash while the bank pays your bills.', icon: CalendarClock, stage: 2 },
  { id: 'rewards', name: 'Rewards Optimizer', blurb: 'Which card (or combo) pays you most for how you already spend.', icon: Gift, stage: 2 },
  { id: 'zero', name: '0% APR Planner', blurb: 'Balance transfers and 0% offers, with a payoff plan.', icon: Percent, stage: 2 },
  { id: 'headstart', name: 'Head Start', blurb: 'What saving for a child from birth can grow into.', icon: Baby, stage: 2 },
  { id: 'spread', name: 'Leverage Spread', blurb: 'Borrowed money magnifies gains and losses. See both.', icon: Scale, stage: 3 },
]

export const toolById = (id: string) => tools.find((t) => t.id === id)
