import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Circle, Clock, Lock } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Notice, RiskBadge } from '../components/ui'
import { modules } from '../data/catalog'
import { stages } from '../data/readiness'
import { useProgress } from '../lib/progress'
import { useSubscription } from '../lib/subscription'
import { isLessonFree } from '../lib/access'

export default function ModulePage() {
  const { moduleId } = useParams()
  const m = modules.find((x) => x.id === moduleId)
  const { lessons, readiness } = useProgress()
  const { premium } = useSubscription()
  if (!m) return <Screen title="Not found" back="/learn">That module doesn’t exist.</Screen>

  return (
    <Screen title={m.title} subtitle={m.tagline} back="/learn">
      <div className="mb-4 flex items-center gap-2">
        <RiskBadge risk={m.risk} />
        <span className="text-xs text-ink-soft">Best acted on at stage {m.stage}: {stages[m.stage].name}</span>
      </div>
      {readiness && m.stage > readiness.stage && (
        <div className="mb-4">
          <Notice tone="example" title="Read now, act later">
            Your readiness check put you at “{stages[readiness.stage].name}.” Learn this material now so you’re ready — but
            finish your current stage before putting real money behind it.
          </Notice>
        </div>
      )}
      <div className="space-y-2">
        {m.lessons.map((l) => {
          const rec = lessons[l.id]
          const locked = !premium && !isLessonFree(l.id)
          return (
            <Link key={l.id} to={`/lesson/${l.id}`} className="block active:opacity-80">
              <Card className="flex items-start gap-3">
                {rec ? (
                  <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald" />
                ) : locked ? (
                  <Lock size={20} className="mt-0.5 shrink-0 text-gold" />
                ) : (
                  <Circle size={22} className="mt-0.5 shrink-0 text-line" />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold leading-snug">{l.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-soft">{l.summary}</p>
                  <div className="mt-1 flex items-center gap-1 text-xs text-ink-soft">
                    <Clock size={12} /> {l.minutes} min
                    {rec && (
                      <span className="ml-2 text-emerald">
                        Quiz {rec.score}/{rec.total}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </Screen>
  )
}
