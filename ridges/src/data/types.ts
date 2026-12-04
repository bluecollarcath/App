export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'steps'; items: string[] }
  | { kind: 'compare'; typical: string; wealthy: string }
  | { kind: 'callout'; tone: 'tip' | 'risk' | 'example'; title: string; text: string }
  | { kind: 'math'; title: string; rows: [string, string][]; note?: string }
  | { kind: 'tool'; toolId: string; text: string }

export type QuizQuestion = {
  q: string
  options: string[]
  answer: number
  explain: string
}

export type Lesson = {
  id: string
  title: string
  minutes: number
  /** In the free tier even if its module isn't. */
  free?: boolean
  summary: string
  blocks: Block[]
  takeaway: string
  quiz: QuizQuestion[]
}

export type RiskLevel = 'foundation' | 'low' | 'medium' | 'high'

export type Module = {
  id: string
  title: string
  tagline: string
  risk: RiskLevel
  /** Readiness stage at which this module becomes appropriate to act on (not just read). */
  stage: 1 | 2 | 3
  /** Whole module is in the free tier (otherwise only its first lesson is). */
  free?: boolean
  lessons: Lesson[]
}
