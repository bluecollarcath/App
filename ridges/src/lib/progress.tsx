import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Stage } from '../data/readiness'
import { useAuth } from './auth'
import { api, ApiError } from './api'

type LessonRecord = { score: number; total: number; at: string }
type State = {
  lessons: Record<string, LessonRecord>
  readiness: { stage: Stage; answers: Record<string, boolean>; at: string } | null
}
export type SyncStatus = 'local' | 'syncing' | 'synced' | 'offline'

const KEY = 'ridges.progress.v1'
/** Account the local progress belongs to (absent = signed-out progress). */
const OWNER_KEY = 'ridges.progress.owner'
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
  syncStatus: SyncStatus
  completeLesson: (id: string, score: number, total: number) => void
  saveReadiness: (stage: Stage, answers: Record<string, boolean>) => void
  reset: () => Promise<void>
}

const ProgressContext = createContext<Ctx | null>(null)

/**
 * Progress lives in localStorage so the app works signed out and offline. When signed in, it is
 * merged with the account's copy on the server (lessons unioned, best score kept, newest readiness
 * result wins) and every change is pushed up, so it follows the user across devices.
 */
export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, ready, logout } = useAuth()
  const [state, setState] = useState<State>(load)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local')
  const lastSynced = useRef<string | null>(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const push = useCallback(
    async (s: State) => {
      setSyncStatus('syncing')
      try {
        const merged = await api<State>('/progress', { method: 'PUT', body: JSON.stringify(s) })
        lastSynced.current = JSON.stringify(merged)
        setState(merged)
        setSyncStatus('synced')
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) logout()
        else setSyncStatus('offline')
      }
    },
    [logout],
  )

  // Sign-in: merge this device's progress into the account, unless it belongs to a different
  // account. Signed out (logout, expired session, password reset, deleted account): clear progress
  // that belonged to an account, so the next person on this device doesn't inherit or upload it.
  useEffect(() => {
    if (!ready) return
    const owner = localStorage.getItem(OWNER_KEY)
    if (user) {
      const local = owner && owner !== user.id ? empty : load()
      localStorage.setItem(OWNER_KEY, user.id)
      lastSynced.current = null
      void push(local)
    } else if (owner) {
      localStorage.removeItem(OWNER_KEY)
      lastSynced.current = null
      setState(empty)
      setSyncStatus('local')
    }
  }, [user, ready, push])

  // Push local changes (debounced) once the initial merge has happened.
  useEffect(() => {
    if (!user || lastSynced.current === null) return
    const json = JSON.stringify(state)
    if (json === lastSynced.current) return
    const t = setTimeout(() => void push(state), 800)
    return () => clearTimeout(t)
  }, [state, user, push])

  // Retry when the connection comes back.
  useEffect(() => {
    const retry = () => {
      if (user) void push(load())
    }
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [user, push])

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

  const reset = useCallback(async () => {
    if (user) {
      await api('/progress', { method: 'DELETE' })
      lastSynced.current = JSON.stringify(empty)
    }
    setState(empty)
  }, [user])

  const value = useMemo(
    () => ({ ...state, syncStatus: user ? syncStatus : ('local' as const), completeLesson, saveReadiness, reset }),
    [state, user, syncStatus, completeLesson, saveReadiness, reset],
  )
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
