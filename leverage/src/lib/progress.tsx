import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Stage } from '../data/readiness'

type LessonRecord = { score: number; total: number; at: string }
type State = {
  lessons: Record<string, LessonRecord>
  readiness: { stage: Stage; answers: Record<string, boolean>; at: string } | null
}

const KEY = 'leverage.progress.v1'
const empty: State = { lessons: {}, readiness: null }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

type Ctx = State & {
  completeLesson: (id: string, score: number, total: number) => void
  saveReadiness: (stage: Stage, answers: Record<string, boolean>) => void
  reset: () => void
}

const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const completeLesson = useCallback((id: string, score: number, total: number) => {
    setState((s) => {
      const prev = s.lessons[id]
      if (prev && prev.score >= score) return s
      return { ...s, lessons: { ...s.lessons, [id]: { score, total, at: new Date().toISOString() } } }
    })
  }, [])

  const saveReadiness = useCallback((stage: Stage, answers: Record<string, boolean>) => {
    setState((s) => ({ ...s, readiness: { stage, answers, at: new Date().toISOString() } }))
  }, [])

  const reset = useCallback(() => setState(empty), [])

  const value = useMemo(() => ({ ...state, completeLesson, saveReadiness, reset }), [state, completeLesson, saveReadiness, reset])
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
