import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Notice } from '../components/ui'
import { readinessQuestions, scoreReadiness, stages } from '../data/readiness'
import { modules } from '../data/modules'
import { useProgress } from '../lib/progress'

export default function Readiness() {
  const { readiness, saveReadiness } = useProgress()
  const [answers, setAnswers] = useState<Record<string, boolean>>(readiness?.answers ?? {})
  const [submitted, setSubmitted] = useState(false)
  const complete = readinessQuestions.every((q) => q.id in answers)

  if (submitted) {
    const { stage, issues } = scoreReadiness(answers)
    const s = stages[stage]
    return (
      <Screen title="Your stage" back="/me">
        <div className="rounded-2xl bg-emerald-dark p-5 text-white">
          <div className="text-xs font-semibold uppercase tracking-wide text-gold-light">Stage {stage} of 3</div>
          <div className="mt-1 font-serif text-2xl">{s.name}</div>
          <p className="mt-2 leading-relaxed text-white/90">{s.headline}</p>
        </div>
        <p className="mt-4 leading-relaxed">{s.body}</p>
        {issues.length > 0 && (
          <div className="mt-4 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-soft">What to work on</h2>
            {issues.map((i) => (
              <div key={i.id} className="flex gap-2 rounded-xl border border-line bg-white p-3 text-sm">
                <AlertTriangle size={16} className={`mt-0.5 shrink-0 ${i.weight === 'minor' ? 'text-gold' : 'text-risk'}`} />
                <span>{i.why}</span>
              </div>
            ))}
          </div>
        )}
        <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wider text-ink-soft">Start here</h2>
        <div className="space-y-2">
          {s.focus.map((id) => {
            const m = modules.find((x) => x.id === id)!
            return (
              <Link key={id} to={`/learn/${id}`} className="block">
                <Card>
                  <div className="font-semibold">{m.title}</div>
                  <div className="text-sm text-ink-soft">{m.tagline}</div>
                </Card>
              </Link>
            )
          })}
        </div>
        <Link to="/" className="mt-6 block rounded-xl bg-emerald py-3 text-center font-semibold text-white">
          Done
        </Link>
      </Screen>
    )
  }

  return (
    <Screen title="Readiness check" subtitle="Nine honest questions. No one sees your answers but you." back="/me">
      <Notice tone="tip">
        Wealthy people don’t start with leverage — they earn the right to use it. This check tells you which strategies
        will make you money right now, and which would cost you.
      </Notice>
      <div className="mt-4 space-y-3">
        {readinessQuestions.map((q, i) => (
          <Card key={q.id}>
            <p className="text-sm font-medium leading-snug">
              {i + 1}. {q.q}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  onClick={() => setAnswers({ ...answers, [q.id]: v })}
                  className={`rounded-xl border py-2 text-sm font-medium ${
                    answers[q.id] === v ? 'border-emerald bg-emerald text-white' : 'border-line bg-paper'
                  }`}
                >
                  {v ? 'Yes' : 'No'}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <button
        disabled={!complete}
        onClick={() => {
          saveReadiness(scoreReadiness(answers).stage, answers)
          setSubmitted(true)
          window.scrollTo(0, 0)
        }}
        className="mt-5 w-full rounded-xl bg-emerald py-3 font-semibold text-white disabled:opacity-40"
      >
        {complete ? 'See my stage' : `Answer all ${readinessQuestions.length} to continue`}
      </button>
    </Screen>
  )
}
