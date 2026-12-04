import type { Block, QuizQuestion, RiskLevel } from '../../content/types'
import type { CatalogLesson, CatalogModule, LessonBody } from '../../content/catalogTypes'
import raw from './catalog.generated.json'

export type { Block, QuizQuestion, RiskLevel, CatalogLesson, CatalogModule, LessonBody }

/** Every module and lesson. Premium lessons carry only a preview; their body comes from the API. */
export const modules = raw as unknown as CatalogModule[]

export const allLessons = modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id })))

export function findLesson(id: string) {
  for (const m of modules) {
    const lesson = m.lessons.find((l) => l.id === id)
    if (lesson) return { module: m, lesson }
  }
  return null
}

export function nextLessonAfter(id: string) {
  const i = allLessons.findIndex((l) => l.id === id)
  return i >= 0 ? (allLessons[i + 1] ?? null) : null
}
