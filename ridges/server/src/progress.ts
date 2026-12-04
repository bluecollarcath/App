/**
 * Learning progress synced across a user's devices. Merging is conflict-free:
 * lessons are unioned (keeping the best quiz score) and the most recent readiness result wins.
 */
type LessonRecord = { score: number; total: number; at: string }
type Readiness = { stage: 1 | 2 | 3; answers: Record<string, boolean>; at: string }
export type Progress = { lessons: Record<string, LessonRecord>; readiness: Readiness | null }

export const emptyProgress: Progress = { lessons: {}, readiness: null }

const isIso = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v))
const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 100

/** Returns a cleaned copy, or null if the payload is not valid progress. */
export function parseProgress(input: unknown): Progress | null {
  if (!input || typeof input !== 'object') return null
  const { lessons, readiness } = input as Record<string, unknown>
  if (!lessons || typeof lessons !== 'object' || Array.isArray(lessons)) return null
  const entries = Object.entries(lessons as Record<string, unknown>)
  if (entries.length > 500) return null
  const out: Progress = { lessons: {}, readiness: null }
  for (const [id, rec] of entries) {
    if (id.length > 100 || !rec || typeof rec !== 'object') return null
    const { score, total, at } = rec as Record<string, unknown>
    if (!isCount(score) || !isCount(total) || !isIso(at)) return null
    out.lessons[id] = { score, total, at }
  }
  if (readiness != null) {
    if (typeof readiness !== 'object') return null
    const { stage, answers, at } = readiness as Record<string, unknown>
    if (stage !== 1 && stage !== 2 && stage !== 3) return null
    if (!answers || typeof answers !== 'object' || Array.isArray(answers) || !isIso(at)) return null
    const cleanAnswers: Record<string, boolean> = {}
    const answerEntries = Object.entries(answers as Record<string, unknown>)
    if (answerEntries.length > 50) return null
    for (const [k, v] of answerEntries) {
      if (k.length > 50 || typeof v !== 'boolean') return null
      cleanAnswers[k] = v
    }
    out.readiness = { stage, answers: cleanAnswers, at }
  }
  return out
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  const lessons = { ...a.lessons }
  for (const [id, rec] of Object.entries(b.lessons)) {
    const prev = lessons[id]
    if (!prev || rec.score > prev.score) lessons[id] = rec
  }
  let readiness = a.readiness
  if (b.readiness && (!readiness || Date.parse(b.readiness.at) > Date.parse(readiness.at))) readiness = b.readiness
  return { lessons, readiness }
}
