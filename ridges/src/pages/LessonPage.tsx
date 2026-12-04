import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Lightbulb, Loader2 } from 'lucide-react'
import { Screen } from '../components/Screen'
import { BlockView } from '../components/BlockView'
import { Quiz } from '../components/Quiz'
import { Disclaimer, Notice } from '../components/ui'
import { findLesson, nextLessonAfter } from '../data/catalog'
import { useProgress } from '../lib/progress'
import { useSubscription } from '../lib/subscription'
import { useAuth } from '../lib/auth'
import { useLessonBody } from '../lib/lessonBody'
import { LockBadge, PremiumGate } from '../components/Paywall'

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const found = findLesson(lessonId)
  const { lessons, completeLesson } = useProgress()
  const { premium, refresh } = useSubscription()
  const { user } = useAuth()
  const { state, retry } = useLessonBody(found?.lesson, premium, Boolean(user))
  if (!found) return <Screen title="Not found" back="/learn">That lesson doesn’t exist.</Screen>
  const { module: m, lesson } = found
  const next = nextLessonAfter(lesson.id)
  const done = !!lessons[lesson.id]
  const body = state.status === 'ready' ? state.body : null

  return (
    <Screen title={lesson.title} subtitle={`${m.title} · ${lesson.minutes} min`} back={`/learn/${m.id}`}>
      {!lesson.free && !body && (
        <div className="mb-3">
          <LockBadge />
        </div>
      )}
      <article className="space-y-4">
        {(body ? body.blocks : lesson.preview).map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
        {body && (
          <div className="flex gap-3 rounded-xl bg-emerald-dark p-4 text-white">
            <Lightbulb size={20} className="mt-0.5 shrink-0 text-gold-light" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-gold-light">Takeaway</div>
              <p className="mt-0.5 leading-relaxed">{body.takeaway}</p>
            </div>
          </div>
        )}
      </article>

      <div className="mt-6">
        {body ? (
          <Quiz key={lesson.id} questions={body.quiz} onDone={(score) => completeLesson(lesson.id, score, body.quiz.length)} />
        ) : state.status === 'loading' ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink-soft">
            <Loader2 size={18} className="animate-spin" /> Loading lesson…
          </div>
        ) : state.status === 'error' ? (
          <Notice tone="risk" title="Couldn’t load this lesson">
            Check your connection and{' '}
            <button onClick={retry} className="font-semibold underline">
              try again
            </button>
            .
          </Notice>
        ) : state.status === 'denied' ? (
          <Notice tone="example" title={user ? 'We couldn’t confirm your subscription' : 'Sign in to read this lesson'}>
            {user ? (
              <>
                If you just subscribed, it can take a moment.{' '}
                <button
                  onClick={() => {
                    void refresh().then(retry)
                  }}
                  className="font-semibold underline"
                >
                  Try again
                </button>{' '}
                or <Link to="/premium" className="font-semibold underline">check your plan</Link>.
              </>
            ) : (
              <>
                Premium lessons need your account. <Link to="/premium" className="font-semibold underline">Sign in</Link>.
              </>
            )}
          </Notice>
        ) : (
          <PremiumGate locked what="This lesson">
            {null}
          </PremiumGate>
        )}
      </div>

      {(done || (body && !body.quiz.length)) && next && (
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
