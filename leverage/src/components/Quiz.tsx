import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import type { QuizQuestion } from '../data/types'

export function Quiz({ questions, onDone }: { questions: QuizQuestion[]; onDone: (score: number) => void }) {
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const q = questions[index]

  if (finished) {
    return (
      <div className="rounded-2xl border border-emerald/30 bg-emerald-light/50 p-4 text-center">
        <div className="text-3xl font-semibold text-emerald-dark tabular-nums">
          {score}/{questions.length}
        </div>
        <p className="mt-1 text-sm text-emerald-dark">
          {score === questions.length ? 'Perfect. Lesson complete.' : 'Lesson complete. Review the explanation and retake any time.'}
        </p>
      </div>
    )
  }

  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) setScore((s) => s + 1)
  }

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1)
      setPicked(null)
    } else {
      setFinished(true)
      onDone(score)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
        Check yourself · {index + 1} of {questions.length}
      </div>
      <p className="font-medium leading-snug">{q.q}</p>
      <div className="mt-3 space-y-2">
        {q.options.map((opt, i) => {
          const state =
            picked === null ? 'idle' : i === q.answer ? 'right' : i === picked ? 'wrong' : 'dim'
          const cls = {
            idle: 'border-line bg-paper active:bg-paper-dim',
            right: 'border-emerald bg-emerald-light text-emerald-dark',
            wrong: 'border-risk bg-risk-pale text-risk',
            dim: 'border-line bg-paper opacity-60',
          }[state]
          return (
            <button
              key={opt}
              onClick={() => choose(i)}
              className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${cls}`}
            >
              <span className="flex-1">{opt}</span>
              {state === 'right' && <CheckCircle2 size={18} />}
              {state === 'wrong' && <XCircle size={18} />}
            </button>
          )
        })}
      </div>
      {picked !== null && (
        <>
          <p className="mt-3 rounded-xl bg-paper-dim/70 p-3 text-sm leading-relaxed">{q.explain}</p>
          <button onClick={next} className="mt-3 w-full rounded-xl bg-emerald py-3 font-semibold text-white active:bg-emerald-dark">
            {index + 1 < questions.length ? 'Next question' : 'Finish lesson'}
          </button>
        </>
      )}
    </div>
  )
}
