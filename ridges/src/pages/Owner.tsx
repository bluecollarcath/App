import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Notice, SectionLabel, Stat } from '../components/ui'
import { useAuth } from '../lib/auth'
import { api } from '../lib/api'
import { findLesson } from '../data/catalog'
import { stages } from '../data/readiness'

type Stats = {
  accounts: number
  signups7d: number
  signups30d: number
  premium: number
  syncedLearners: number
  lessonsCompleted: number
  readinessStages: Record<'1' | '2' | '3', number>
  topLessons: { id: string; completions: number }[]
}

export default function Owner() {
  const { user, ready } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    setError(false)
    api<Stats>('/owner/stats')
      .then(setStats)
      .catch(() => setError(true))
  }, [])

  const isOwner = user?.role === 'owner'
  useEffect(() => {
    if (isOwner) load()
  }, [isOwner, load])

  if (ready && !isOwner) return <Navigate to="/me" replace />

  const stageTotal = stats ? Object.values(stats.readinessStages).reduce((a, b) => a + b, 0) : 0
  return (
    <Screen title="Owner dashboard" subtitle="Totals across all accounts. No individual user data." back="/me">
      <div className="mb-3 flex justify-end">
        <button onClick={load} className="flex items-center gap-1 text-sm font-medium text-emerald">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      {error && <Notice tone="risk">Couldn’t load stats. Check your connection and refresh.</Notice>}
      {!stats && !error && <p className="text-sm text-ink-soft">Loading…</p>}
      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Accounts" value={String(stats.accounts)} />
            <Stat label="Active Premium" value={String(stats.premium)} tone="gold" sub="from RevenueCat updates" />
            <Stat label="New, last 7 days" value={String(stats.signups7d)} tone="good" />
            <Stat label="New, last 30 days" value={String(stats.signups30d)} tone="good" />
            <Stat label="Learners with synced progress" value={String(stats.syncedLearners)} />
            <Stat label="Lessons completed" value={String(stats.lessonsCompleted)} />
          </div>

          <SectionLabel>Readiness stages</SectionLabel>
          <Card>
            {([1, 2, 3] as const).map((n) => {
              const count = stats.readinessStages[String(n) as '1' | '2' | '3'] ?? 0
              return (
                <div key={n} className="mb-2 last:mb-0">
                  <div className="flex justify-between text-sm">
                    <span>
                      {n}. {stages[n].name}
                    </span>
                    <span className="font-semibold tabular-nums">{count}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-dim">
                    <div className="h-full rounded-full bg-emerald" style={{ width: `${stageTotal ? (count / stageTotal) * 100 : 0}%` }} />
                  </div>
                </div>
              )
            })}
            {stageTotal === 0 && <p className="text-sm text-ink-soft">No readiness results synced yet.</p>}
          </Card>

          <SectionLabel>Most completed lessons</SectionLabel>
          <Card className="divide-y divide-line p-0">
            {stats.topLessons.length === 0 && <p className="p-4 text-sm text-ink-soft">No lessons completed yet.</p>}
            {stats.topLessons.map((l) => (
              <div key={l.id} className="flex justify-between gap-3 px-4 py-2.5 text-sm">
                <span>{findLesson(l.id)?.lesson.title ?? l.id}</span>
                <span className="font-semibold tabular-nums">{l.completions}</span>
              </div>
            ))}
          </Card>
          <p className="mt-4 text-xs text-ink-soft">
            Only signed-in learners are counted. Revenue, refunds and churn are in your RevenueCat dashboard.
          </p>
        </>
      )}
    </Screen>
  )
}
