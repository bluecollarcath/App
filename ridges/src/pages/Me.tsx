import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { BarChart3, BookA, ChevronRight, Cloud, CloudOff, Crown, LogOut, MailCheck, ShieldCheck, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Disclaimer, Notice, SectionLabel, Stat } from '../components/ui'
import { allLessons, modules } from '../data/catalog'
import { stages } from '../data/readiness'
import { useProgress } from '../lib/progress'
import { useAuth } from '../lib/auth'
import { useSubscription } from '../lib/subscription'

export default function Me() {
  const { lessons, readiness, reset, syncStatus } = useProgress()
  const location = useLocation()
  const justDeleted = Boolean((location.state as { deleted?: boolean } | null)?.deleted)
  const { user, logout, requestEmailVerification } = useAuth()
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null)
  const isOwner = user?.role === 'owner'
  const { premium } = useSubscription()
  const track = premium ? allLessons : allLessons.filter((l) => l.free)
  const doneCount = track.filter((l) => lessons[l.id]).length
  const records = Object.values(lessons)
  const correct = records.reduce((s, r) => s + r.score, 0)
  const total = records.reduce((s, r) => s + r.total, 0)
  const modulesDone = modules.filter((m) => {
    const visible = premium ? m.lessons : m.lessons.filter((l) => l.free)
    return visible.length > 0 && visible.every((l) => lessons[l.id])
  }).length

  return (
    <Screen title="Me" subtitle={user ? undefined : 'Sign in to save your progress to your account.'}>
      {justDeleted && (
        <div className="mb-4">
          <Notice tone="tip" title="Your account was deleted">
            Your account and synced progress have been removed.
          </Notice>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Stat label={premium ? 'Lessons' : 'Free lessons'} value={`${doneCount}/${track.length}`} />
        <Stat label="Modules" value={`${modulesDone}/${modules.length}`} />
        <Stat label="Quiz score" value={total ? `${Math.round((correct / total) * 100)}%` : '—'} />
      </div>

      <SectionLabel>Account</SectionLabel>
      {isOwner && (
        <Link to="/owner" className="mb-2 block">
          <Card className="flex items-center gap-3 border-gold/50 bg-gold-pale">
            <Crown size={22} className="text-gold" />
            <div className="flex-1">
              <div className="font-semibold">Owner access</div>
              <div className="text-sm text-ink-soft">Everything unlocked. Open the owner dashboard.</div>
            </div>
            <BarChart3 size={18} className="text-gold" />
          </Card>
        </Link>
      )}
      {user?.ownerPending && (
        <div className="mb-2">
          <Notice tone="example" title="Activate owner access">
            This email is set up as an owner. Verify it to unlock everything.{' '}
            {verifyMsg ? (
              <span className="font-semibold">{verifyMsg}</span>
            ) : (
              <button
                onClick={() => {
                  requestEmailVerification()
                    .then(() => setVerifyMsg('Check your inbox for the link.'))
                    .catch((e: unknown) => setVerifyMsg(e instanceof Error ? e.message : 'Couldn’t send the email.'))
                }}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                <MailCheck size={14} /> Send verification email
              </button>
            )}
          </Notice>
        </div>
      )}
      <Link to="/premium">
        <Card className="flex items-center gap-3">
          <Sparkles size={22} className="text-gold" />
          <div className="flex-1">
            <div className="font-semibold">{isOwner ? 'Premium (included with owner access)' : premium ? 'Premium is active' : 'Ridges Premium'}</div>
            <div className="text-sm text-ink-soft">
              {user ? `Signed in as ${user.email}` : 'Sign in or create an account to subscribe.'}
            </div>
          </div>
          <ChevronRight size={18} className="text-ink-soft" />
        </Card>
      </Link>
      {user && (
        <>
          <div className="mt-2 flex items-center gap-1.5 px-1 text-xs text-ink-soft">
            {syncStatus === 'offline' ? <CloudOff size={14} /> : <Cloud size={14} className="text-emerald" />}
            {
              {
                local: 'Progress saved on this device',
                syncing: 'Syncing progress…',
                synced: 'Progress synced to your account',
                offline: 'Offline — progress will sync when you reconnect',
              }[syncStatus]
            }
          </div>
          <button onClick={logout} className="mt-2 flex items-center gap-1.5 px-1 text-sm font-medium text-emerald">
            <LogOut size={15} /> Sign out
          </button>
        </>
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
            <img src="/brand/emblem.png" alt="" className="h-7 w-7" />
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
        <div className="flex justify-center gap-5 py-1 text-sm font-medium text-emerald">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Use</Link>
        </div>
        <button
          onClick={() => {
            const where = user ? 'on every device signed in to your account' : 'on this device'
            if (confirm(`Erase all lessons and your readiness result ${where}?`)) void reset()
          }}
          className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left text-risk"
        >
          <RotateCcw size={20} />
          <span className="font-medium">Reset progress</span>
        </button>
        {user && (
          <Link to="/account/delete" className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-4 text-risk">
            <Trash2 size={20} />
            <span className="font-medium">Delete account</span>
          </Link>
        )}
      </div>
      <Disclaimer />
    </Screen>
  )
}
