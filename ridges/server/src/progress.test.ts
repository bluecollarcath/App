import { describe, expect, it } from 'vitest'
import { emptyProgress, mergeProgress, parseProgress } from './progress.js'

const lesson = (score: number, at = '2026-12-01T00:00:00Z') => ({ score, total: 3, at })

describe('parseProgress', () => {
  it('accepts valid progress', () => {
    const p = { lessons: { a: lesson(2) }, readiness: { stage: 2, answers: { carry: false }, at: '2026-12-01T00:00:00Z' } }
    expect(parseProgress(p)).toEqual(p)
  })
  it('strips unknown fields', () => {
    expect(parseProgress({ lessons: { a: { ...lesson(1), extra: 'x' } }, readiness: null, admin: true })).toEqual({
      lessons: { a: lesson(1) },
      readiness: null,
    })
  })
  it.each([
    ['not an object', 'hello'],
    ['lessons array', { lessons: [], readiness: null }],
    ['non-numeric score', { lessons: { a: { score: 'lots', total: 3, at: '2026-12-01T00:00:00Z' } } }],
    ['negative score', { lessons: { a: { score: -1, total: 3, at: '2026-12-01T00:00:00Z' } } }],
    ['bad date', { lessons: { a: { score: 1, total: 3, at: 'yesterday' } } }],
    ['bad stage', { lessons: {}, readiness: { stage: 4, answers: {}, at: '2026-12-01T00:00:00Z' } }],
    ['non-boolean answer', { lessons: {}, readiness: { stage: 1, answers: { x: 'yes' }, at: '2026-12-01T00:00:00Z' } }],
    ['too many lessons', { lessons: Object.fromEntries(Array.from({ length: 501 }, (_, i) => [`l${i}`, lesson(1)])) }],
  ])('rejects %s', (_name, input) => {
    expect(parseProgress(input)).toBeNull()
  })
})

describe('mergeProgress', () => {
  it('unions lessons and keeps the better score', () => {
    const a = { lessons: { x: lesson(3), y: lesson(1) }, readiness: null }
    const b = { lessons: { y: lesson(2), z: lesson(1) }, readiness: null }
    expect(mergeProgress(a, b).lessons).toEqual({ x: lesson(3), y: lesson(2), z: lesson(1) })
  })
  it('does not replace a better score with a worse one', () => {
    const merged = mergeProgress({ lessons: { x: lesson(3) }, readiness: null }, { lessons: { x: lesson(1, '2026-12-05T00:00:00Z') }, readiness: null })
    expect(merged.lessons.x.score).toBe(3)
  })
  it('keeps the most recent readiness result, either way round', () => {
    const older = { stage: 1 as const, answers: {}, at: '2026-11-01T00:00:00Z' }
    const newer = { stage: 3 as const, answers: {}, at: '2026-12-01T00:00:00Z' }
    expect(mergeProgress({ lessons: {}, readiness: older }, { lessons: {}, readiness: newer }).readiness).toBe(newer)
    expect(mergeProgress({ lessons: {}, readiness: newer }, { lessons: {}, readiness: older }).readiness).toBe(newer)
  })
  it('is a no-op with empty progress', () => {
    const a = { lessons: { x: lesson(2) }, readiness: null }
    expect(mergeProgress(a, emptyProgress)).toEqual(a)
    expect(mergeProgress(emptyProgress, a)).toEqual(a)
  })
})
