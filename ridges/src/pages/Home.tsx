import { Link } from 'react-router-dom'
import { ArrowRight, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Disclaimer, SectionLabel } from '../components/ui'
import { allLessons, modules } from '../data/catalog'
import { stages } from '../data/readiness'
import { tools } from '../data/tools'
import { useProgress } from '../lib/progress'
import { useSubscription } from '../lib/subscription'

/** One “typical vs wealthy” contrast per day, pulled from the free lessons. */
function insightOfTheDay() {
  const compares = modules.flatMap((m) =>
    m.lessons.flatMap((l) => (l.body?.blocks ?? []).filter((b) => b.kind === 'compare').map((b) => ({ lesson: l, block: b }))),
  )
  const day = Math.floor(Date.now() / 86_400_000)
  return compares[day % compares.length]
}

export default function Home() {
  const { lessons, readiness } = useProgress()
  const { premium } = useSubscription()
  const track = premium ? allLessons : allLessons.filter((l) => l.free)
  const done = track.filter((l) => lessons[l.id]).length
  const focus = readiness ? stages[readiness.stage].focus : ['mindset']
  const open = (l: (typeof allLessons)[number]) => premium || l.free
  const next =
    allLessons.find((l) => focus.includes(l.moduleId) && !lessons[l.id] && open(l)) ??
    allLessons.find((l) => !lessons[l.id] && open(l))
  const insight = insightOfTheDay()
  const pct = track.length ? Math.round((done / track.length) * 100) : 0

  return (
    <Screen
      title={<img src="/brand/wordmark-compact.png" alt="Ridges" className="h-11 w-auto" />}
      subtitle="Guard the edge of every dollar."
    >
      <div className="rounded-2xl bg-gradient-to-br from-emerald to-emerald-dark p-5 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-gold-light">Your progress</div>
            <div className="mt-1 text-3xl font-semibold tabular-nums">{pct}%</div>
            <div className="text-sm text-white/80">
              {done} of {track.length} {premium ? 'lessons' : 'free lessons'}
            </div>
          </div>
          <Ring value={pct} />
        </div>
        {next && (
          <Link to={`/lesson/${next.id}`} className="mt-4 flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 active:bg-white/20">
            <div>
              <div className="text-xs text-white/70">{done ? 'Continue' : 'Start here'}</div>
              <div className="font-semibold">{next.title}</div>
            </div>
            <ArrowRight size={20} className="text-gold-light" />
          </Link>
        )}
      </div>

      {done === 0 && (
        <Link to="/about" className="mt-3 flex items-center gap-3 rounded-2xl border border-gold/40 bg-gold-pale p-3 active:opacity-80">
          <img src="/brand/emblem.png" alt="" className="h-10 w-10" />
          <div className="flex-1 text-sm">
            <span className="font-semibold">Why are there ridges on a quarter?</span>
            <span className="block text-ink-soft">The centuries-old reason behind our name.</span>
          </div>
          <ArrowRight size={18} className="text-gold" />
        </Link>
      )}

      <SectionLabel>Your stage</SectionLabel>
      {readiness ? (
        <Link to="/readiness">
          <Card className="flex items-center gap-3">
            <ShieldCheck size={26} className="shrink-0 text-emerald" />
            <div className="flex-1">
              <div className="text-xs text-ink-soft">Stage {readiness.stage} of 3</div>
              <div className="font-semibold">{stages[readiness.stage].name}</div>
              <div className="text-sm text-ink-soft">{stages[readiness.stage].headline}</div>
            </div>
          </Card>
        </Link>
      ) : (
        <Link to="/readiness">
          <Card className="border-gold/40 bg-gold-pale">
            <div className="font-semibold">Take the 2-minute readiness check</div>
            <p className="mt-0.5 text-sm text-ink-soft">
              Find out which strategies will make you money now — and which would break your bank.
            </p>
            <div className="mt-2 flex items-center gap-1 text-sm font-semibold text-emerald">
              Start <ArrowRight size={16} />
            </div>
          </Card>
        </Link>
      )}

      {insight && insight.block.kind === 'compare' && (
        <>
          <SectionLabel>Today’s shift</SectionLabel>
          <Link to={`/lesson/${insight.lesson.id}`}>
            <Card>
              <div className="text-xs text-ink-soft">Most people</div>
              <p className="text-sm leading-relaxed">{insight.block.typical}</p>
              <div className="mt-3 text-xs font-semibold text-emerald">The wealthy</div>
              <p className="text-sm leading-relaxed">{insight.block.wealthy}</p>
              <div className="mt-2 text-xs text-ink-soft">From: {insight.lesson.title}</div>
            </Card>
          </Link>
        </>
      )}

      <SectionLabel>Run the numbers</SectionLabel>
      <div className="grid grid-cols-2 gap-2">
        {tools.map((t) => {
          const Icon = t.icon
          return (
            <Link key={t.id} to={`/tools/${t.id}`} className="rounded-2xl border border-line bg-white p-3 active:opacity-80">
              <div className="flex justify-between">
                <Icon size={20} className="text-emerald" />
                {!t.free && !premium && <Lock size={14} className="text-gold" />}
              </div>
              <div className="mt-2 text-sm font-semibold leading-tight">{t.name}</div>
            </Link>
          )
        })}
      </div>
      {!premium && (
        <Link to="/premium" className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-dark p-4 text-white active:opacity-90">
          <Sparkles size={22} className="shrink-0 text-gold-light" />
          <div className="flex-1">
            <div className="font-semibold">Unlock the full playbook</div>
            <div className="text-sm text-white/75">Every lesson and calculator with Ridges Premium.</div>
          </div>
          <ArrowRight size={18} className="text-gold-light" />
        </Link>
      )}
      <Disclaimer />
    </Screen>
  )
}

function Ring({ value }: { value: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden>
      <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="7" />
      <circle
        cx="34"
        cy="34"
        r={r}
        fill="none"
        stroke="var(--color-gold-light)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        transform="rotate(-90 34 34)"
      />
    </svg>
  )
}
