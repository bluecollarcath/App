import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Lightbulb } from 'lucide-react'
import { Screen } from '../components/Screen'
import { BlockView } from '../components/BlockView'
import { Quiz } from '../components/Quiz'
import { Disclaimer } from '../components/ui'
import { findLesson, nextLessonAfter } from '../data/modules'
import { useProgress } from '../lib/progress'

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const found = findLesson(lessonId)
  const { lessons, completeLesson } = useProgress()
  if (!found) return <Screen title="Not found" back="/learn">That lesson doesn’t exist.</Screen>
  const { module: m, lesson } = found
  const next = nextLessonAfter(lesson.id)
  const done = !!lessons[lesson.id]

  return (
    <Screen title={lesson.title} subtitle={`${m.title} · ${lesson.minutes} min`} back={`/learn/${m.id}`}>
      <article className="space-y-4">
        {lesson.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
        <div className="flex gap-3 rounded-xl bg-emerald-dark p-4 text-white">
          <Lightbulb size={20} className="mt-0.5 shrink-0 text-gold-light" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-gold-light">Takeaway</div>
            <p className="mt-0.5 leading-relaxed">{lesson.takeaway}</p>
          </div>
        </div>
      </article>

      <div className="mt-6">
        <Quiz key={lesson.id} questions={lesson.quiz} onDone={(score) => completeLesson(lesson.id, score, lesson.quiz.length)} />
      </div>

      {(done || !lesson.quiz.length) && next && (
        <Link
          to={`/lesson/${next.id}`}
          className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-white p-4 active:opacity-80"
        >
          <div>
            <div className="text-xs text-ink-soft">Up next</div>
            <div className="font-semibold">{next.title}</div>
          </div>
          <ArrowRight size={20} className="text-emerald" />
        </Link>
      )}
      <Disclaimer />
    </Screen>
  )
}
