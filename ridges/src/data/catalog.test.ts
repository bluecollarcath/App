import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildContent, outputs, serialize } from '../../scripts/build-content'
import { modules as source } from '../../content/modules'

const { catalog, premium } = buildContent()

describe('generated content', () => {
  it('is up to date (run `npm run content` if this fails)', () => {
    expect(readFileSync(outputs.catalog, 'utf8')).toBe(serialize(catalog))
    expect(readFileSync(outputs.premium, 'utf8')).toBe(serialize(premium))
  })

  it('ships no premium lesson text in the app catalog', () => {
    const lessons = catalog.flatMap((m) => m.lessons)
    for (const l of lessons.filter((x) => !x.free)) {
      expect(l.body).toBeUndefined()
      expect(l.preview.length).toBe(1)
    }
    const shipped = JSON.stringify(catalog)
    for (const [id, body] of Object.entries(premium)) {
      expect(shipped, `takeaway of ${id}`).not.toContain(body.takeaway)
      for (const q of body.quiz) expect(shipped, `quiz of ${id}`).not.toContain(q.explain)
    }
  })

  it('applies the free-tier rule', () => {
    const free = (id: string) => catalog.flatMap((m) => m.lessons).find((l) => l.id === id)?.free
    expect(free('saving-isnt-a-plan')).toBe(true) // free module
    expect(free('how-cards-work')).toBe(true) // first lesson of a premium module
    expect(free('the-float')).toBe(false) // later lesson
    expect(free('wills-and-beneficiaries')).toBe(true) // marked free
    expect(free('trusts-explained')).toBe(false)
  })

  it('keeps every lesson, in order', () => {
    expect(catalog.flatMap((m) => m.lessons.map((l) => l.id))).toEqual(source.flatMap((m) => m.lessons.map((l) => l.id)))
  })

  it('every lesson has a quiz whose answers point at real options', () => {
    for (const m of source)
      for (const l of m.lessons) {
        expect(l.quiz.length, l.id).toBeGreaterThan(0)
        for (const q of l.quiz) expect(q.options[q.answer], `${l.id}: ${q.q}`).toBeDefined()
      }
  })
})
