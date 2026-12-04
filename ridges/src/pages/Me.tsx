import { Link } from 'react-router-dom'
import { BookA, ChevronRight, LogOut, ShieldCheck, RotateCcw, Sparkles } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Disclaimer, SectionLabel, Stat } from '../components/ui'
import { allLessons, modules } from '../data/modules'
import { stages } from '../data/readiness'
import { useProgress } from '../lib/progress'
import { useAuth } from '../lib/auth'
import { useSubscription } from '../lib/subscription'

export default function Me() {
  const { lessons, readiness, reset } = useProgress()
  const { user, logout } = useAuth()
  const { premium } = useSubscription()
  const records = Object.values(lessons)
  const correct = records.reduce((s, r) => s + r.score, 0)
  const total = records.reduce((s, r) => s + r.total, 0)
  const modulesDone = modules.filter((m) => m.lessons.every((l) => lessons[l.id])).length

  return (
    <Screen title="Me" subtitle="Your progress is saved on this device only.">
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Lessons" value={`${records.length}/${allLessons.length}`} />
        <Stat label="Modules" value={`${modulesDone}/${modules.length}`} />
        <Stat label="Quiz score" value={total ? `${Math.round((correct / total) * 100)}%` : '—'} />
      </div>

      <SectionLabel>Account</SectionLabel>
      <Link to="/premium">
        <Card className="flex items-center gap-3">
          <Sparkles size={22} className="text-gold" />
          <div className="flex-1">
            <div className="font-semibold">{premium ? 'Premium is active' : 'Ridges Premium'}</div>
            <div className="text-sm text-ink-soft">
              {user ? `Signed in as ${user.email}` : 'Sign in or create an account to subscribe.'}
            </div>
          </div>
          <ChevronRight size={18} className="text-ink-soft" />
        </Card>
      </Link>
      {user && (
        <button onClick={logout} className="mt-2 flex items-center gap-1.5 px-1 text-sm font-medium text-emerald">
          <LogOut size={15} /> Sign out
        </button>
      )}

      <SectionLabel>Readiness</SectionLabel>
      <Link to="/readiness">
        <Card className="flex items-center gap-3">
          <ShieldCheck size={24} className="text-emerald" />
          <div className="flex-1">
            <div className="font-semibold">{readiness ? `Stage ${readiness.stage}: ${stages[readiness.stage].name}` : 'Not taken yet'}</div>
            <div className="text-sm text-ink-soft">{readiness ? 'Retake whenever your situation changes.' : 'Find out where to start.'}</div>
          </div>
          <ChevronRight size={18} className="text-ink-soft" />
        </Card>
      </Link>

      <SectionLabel>The three stages</SectionLabel>
      <div className="space-y-2">
        {([1, 2, 3] as const).map((n) => (
          <div
            key={n}
            className={`rounded-xl border p-3 ${readiness?.stage === n ? 'border-emerald bg-emerald-light/50' : 'border-line bg-white'}`}
          >
            <div className="text-sm font-semibold">
              {n}. {stages[n].name}
            </div>
            <div className="text-sm text-ink-soft">{stages[n].headline}</div>
          </div>
        ))}
      </div>

      <SectionLabel>More</SectionLabel>
      <div className="space-y-2">
        <Link to="/about">
          <Card className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-6 w-6 rounded-md" />
            <span className="flex-1 font-medium">Why “Ridges”?</span>
            <ChevronRight size={18} className="text-ink-soft" />
          </Card>
        </Link>
        <Link to="/glossary">
          <Card className="flex items-center gap-3">
            <BookA size={20} className="text-emerald" />
            <span className="flex-1 font-medium">Glossary</span>
            <ChevronRight size={18} className="text-ink-soft" />
          </Card>
        </Link>
        <button
          onClick={() => {
            if (confirm('Erase all lessons and your readiness result on this device?')) reset()
          }}
          className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left text-risk"
        >
          <RotateCcw size={20} />
          <span className="font-medium">Reset progress</span>
        </button>
      </div>
      <Disclaimer />
    </Screen>
  )
}
