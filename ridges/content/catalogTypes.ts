import type { Block, Lesson, Module } from './types'

/** Shapes of the generated files (see scripts/build-content.ts). */
export type LessonBody = Pick<Lesson, 'blocks' | 'takeaway' | 'quiz'>
export type CatalogLesson = Pick<Lesson, 'id' | 'title' | 'minutes' | 'summary'> & {
  free: boolean
  /** Shown to everyone: the lesson's opening block. */
  preview: Block[]
  /** Full lesson, included only for free lessons. */
  body?: LessonBody
}
export type CatalogModule = Omit<Module, 'lessons'> & { lessons: CatalogLesson[] }
