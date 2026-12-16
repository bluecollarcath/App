// The four RQ plans. Prices are in US cents. Yearly is the same plan paid
// once, with two months free (10x the monthly price).

export type PlanId = 'open' | 'practice' | 'review' | 'chambers'
export type Term = 'monthly' | 'yearly'

export type Plan = {
  id: PlanId
  name: string
  monthlyCents: number
  yearlyCents: number
  /** Credits granted. For Open this is a one-time grant; for paid plans it arrives each month. */
  credits: number
  recurring: boolean
  /** Unused credits carry into next month instead of resetting. */
  rollover: boolean
  /** Credits charged for a second (or later) examination of the same belief. */
  reExamCost: number
  /** Can file beliefs into the repository. */
  canFile: boolean
  /** Keeps every examination of a belief, not just the latest. */
  keepsHistory: boolean
  /** Can export the whole shelf as JSON. */
  canExport: boolean
  perks: string[]
}

export const COST = {
  belief: 1,
  examination: 2,
  /** Each time RQ argues back against one of your replies. */
  argument: 1,
} as const

export const PLANS: Record<PlanId, Plan> = {
  open: {
    id: 'open',
    name: 'Open',
    monthlyCents: 0,
    yearlyCents: 0,
    credits: 8,
    recurring: false,
    rollover: false,
    reExamCost: COST.examination,
    canFile: false,
    keepsHistory: false,
    canExport: false,
    perks: ['8 credits, once', 'The full examination', 'Search your desk'],
  },
  practice: {
    id: 'practice',
    name: 'Practice',
    monthlyCents: 800,
    yearlyCents: 8000,
    credits: 20,
    recurring: true,
    rollover: false,
    reExamCost: COST.examination,
    canFile: false,
    keepsHistory: false,
    canExport: false,
    perks: ['20 credits a month', 'Room for a working month of beliefs'],
  },
  review: {
    id: 'review',
    name: 'Review',
    monthlyCents: 1400,
    yearlyCents: 14000,
    credits: 30,
    recurring: true,
    rollover: false,
    reExamCost: 1,
    canFile: false,
    keepsHistory: false,
    canExport: false,
    perks: ['30 credits a month', 'A second examination costs 1 credit, not 2'],
  },
  chambers: {
    id: 'chambers',
    name: 'Chambers',
    monthlyCents: 2400,
    yearlyCents: 24000,
    credits: 40,
    recurring: true,
    rollover: true,
    reExamCost: 0,
    canFile: true,
    keepsHistory: true,
    canExport: true,
    perks: [
      '40 credits a month that roll over',
      'Re-examinations are free',
      'File beliefs into the repository',
      'Every examination is kept, not just the latest',
      'Export your whole shelf',
    ],
  },
}

export function isPlanId(v: unknown): v is PlanId {
  return typeof v === 'string' && v in PLANS
}

export function isTerm(v: unknown): v is Term {
  return v === 'monthly' || v === 'yearly'
}
