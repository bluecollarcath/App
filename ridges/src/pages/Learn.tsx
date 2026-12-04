import { Link } from 'react-router-dom'
import { BookA, ChevronRight } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Disclaimer, RiskBadge } from '../components/ui'
import { modules } from '../data/modules'
import { useProgress } from '../lib/progress'
import { useSubscription } from '../lib/subscription'
import { isLessonFree } from '../lib/access'

export default function Learn() {
  const { lessons, readiness } = useProgress()
  const { premium } = useSubscription()
  return (
    <Screen title="Learn" subtitle="How the wealthy actually handle money — with the guardrails.">
      <div className="space-y-3">
        {modules.map((m, i) => {
          const done = m.lessons.filter((l) => lessons[l.id]).length
          const ahead = readiness && m.stage > readiness.stage
          const lockedCount = premium ? 0 : m.lessons.filter((l) => !isLessonFree(l.id)).length
          return (
            <Link key={m.id} to={`/learn/${m.id}`} className="block active:opacity-80">
              <Card>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-dark font-serif text-gold-light">
                    {i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{m.title}</h3>
                      <RiskBadge risk={m.risk} />
                    </div>
                    <p className="mt-0.5 text-sm text-ink-soft">{m.tagline}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-dim">
                      <div className="h-full bg-emerald" style={{ width: `${(done / m.lessons.length) * 100}%` }} />
                    </div>
                    <div className="mt-1 flex justify-between text-xs text-ink-soft">
                      <span>
                        {done}/{m.lessons.length} lessons
                      </span>
                      <span className="text-gold">
                        {[ahead && 'Read now, act later', lockedCount > 0 && `${lockedCount} Premium`].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="mt-2 shrink-0 text-ink-soft" />
                </div>
              </Card>
            </Link>
          )
        })}
        <Link to="/glossary" className="flex items-center gap-3 rounded-2xl border border-line bg-paper-dim/50 p-4 active:opacity-80">
          <BookA size={20} className="text-emerald" />
          <span className="flex-1 font-medium">Glossary</span>
          <ChevronRight size={18} className="text-ink-soft" />
        </Link>
      </div>
      <Disclaimer />
    </Screen>
  )
}
