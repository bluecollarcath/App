import { modules } from '../data/modules'
import { toolById } from '../data/tools'

/**
 * Free tier: everything that keeps people safe is free: the readiness check, the Mindset, Usury
 * and Guardrails modules, the first lesson of every module, lessons marked `free` (wills and
 * beneficiaries), the glossary, and the Debt Payoff, True APR and Utilization tools. Premium unlocks the rest of the playbook and the advanced calculators.
 */
export function isLessonFree(lessonId: string) {
  for (const m of modules) {
    const i = m.lessons.findIndex((l) => l.id === lessonId)
    if (i >= 0) return Boolean(m.free || i === 0 || m.lessons[i].free)
  }
  return false
}

export function isToolFree(toolId: string) {
  return Boolean(toolById(toolId)?.free)
}
