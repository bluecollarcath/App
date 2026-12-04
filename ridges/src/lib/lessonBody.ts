import { useCallback, useEffect, useState } from 'react'
import type { CatalogLesson, LessonBody } from '../data/catalog'
import { api, ApiError } from './api'

const cache = new Map<string, LessonBody>()

export type LessonBodyState =
  | { status: 'ready'; body: LessonBody }
  | { status: 'locked' }
  | { status: 'loading' }
  | { status: 'denied' }
  | { status: 'error' }

/**
 * Free lessons ship with the app. Premium lessons are fetched from the API, which only returns
 * them to signed-in subscribers; results are cached in memory for the session.
 */
export function useLessonBody(lesson: CatalogLesson | undefined, premium: boolean, signedIn: boolean) {
  const id = lesson?.id ?? ''
  const [fetched, setFetched] = useState<{ id: string; state: LessonBodyState } | null>(null)
  const [attempt, setAttempt] = useState(0)

  const needsFetch = Boolean(lesson && !lesson.body && premium && signedIn && !cache.has(id))

  useEffect(() => {
    if (!needsFetch) return
    let cancelled = false
    api<LessonBody>(`/lessons/${encodeURIComponent(id)}`)
      .then((body) => {
        cache.set(id, body)
        if (!cancelled) setFetched({ id, state: { status: 'ready', body } })
      })
      .catch((err) => {
        if (cancelled) return
        const denied = err instanceof ApiError && (err.status === 401 || err.status === 403)
        setFetched({ id, state: { status: denied ? 'denied' : 'error' } })
      })
    return () => {
      cancelled = true
    }
  }, [id, needsFetch, attempt])

  const retry = useCallback(() => {
    setFetched(null)
    setAttempt((n) => n + 1)
  }, [])

  let state: LessonBodyState
  if (!lesson) state = { status: 'error' }
  else if (lesson.body) state = { status: 'ready', body: lesson.body }
  else if (cache.has(id)) state = { status: 'ready', body: cache.get(id)! }
  else if (!premium) state = { status: 'locked' }
  else if (!signedIn) state = { status: 'denied' }
  else state = fetched?.id === id ? fetched.state : { status: 'loading' }

  return { state, retry }
}
