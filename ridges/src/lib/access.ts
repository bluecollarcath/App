import { findLesson } from '../data/catalog'
import { toolById } from '../data/tools'

/**
 * Free tier: everything that keeps people safe is free: the readiness check, the Mindset, Usury
 * and Guardrails modules, the first lesson of every module, lessons marked `free` (wills and
 * beneficiaries), the glossary, and the Debt Payoff, True APR and Utilization tools. The rule
 * itself lives in scripts/build-content.ts; premium lesson text is only served by the API.
 */
export function isLessonFree(lessonId: string) {
  return Boolean(findLesson(lessonId)?.lesson.free)
}

export function isToolFree(toolId: string) {
  return Boolean(toolById(toolId)?.free)
}
