import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, ArrowLeft, Check, Loader2, PenLine, RotateCw, Sparkles, Trash2 } from 'lucide-react'
import { api, parseDate, type Account, type BeliefDetail, type Examination } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorNote, StatusChip } from '../components/ui'

function ExamStack({ exam, latest }: { exam: Examination; latest: boolean }) {
  return (
    <div className={`space-y-2.5 ${latest ? '' : 'opacity-70'}`}>
      {!latest && (
        <p className="pt-2 text-xs text-dim">
          Earlier examination · {parseDate(exam.createdAt).toLocaleDateString()} · of “{exam.beliefText}”
        </p>
      )}
      <section className="plate border-l-4 !border-l-rose p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-rose">The other side</h3>
        <p className="mt-2 leading-relaxed">{exam.otherSide}</p>
      </section>
      <section className="plate p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-amber">What it assumes</h3>
        <ul className="mt-2 space-y-1.5">
          {exam.assumptions.map((a) => (
            <li key={a} className="flex gap-2.5 leading-relaxed text-bone/90"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-amber" />{a}</li>
          ))}
        </ul>
      </section>
      <section className="plate p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-dim">Where it holds</h3>
        <p className="mt-2 leading-relaxed">{exam.whereItHolds}</p>
      </section>
      <section className="plate border-mint-deep/60 bg-mint/5 p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-mint">A sharper line</h3>
        <p className="mt-2 text-lg font-medium leading-snug">{exam.sharperLine}</p>
      </section>
    </div>
  )
}

export default function Belief() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { account, setAccount } = useAuth()
  const [data, setData] = useState<BeliefDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  useEffect(() => {
    api<BeliefDetail>(`/beliefs/${id}`).then(setData).catch((e) => setError(e.message))
  }, [id])

  async function act(name: string, path: string, body?: unknown) {
    setBusy(name)
    setError(null)
    try {
      const r = await api<BeliefDetail & { account?: Account }>(`/beliefs/${id}${path}`, {
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      })
      setData(r)
      if (r.account) setAccount(r.account)
      return true
    } catch (e) {
      setError((e as Error).message)
      return false
    } finally {
      setBusy(null)
    }
  }

  async function sendReply(e: FormEvent) {
    e.preventDefault()
    if (await act('reply', '/replies', { text: reply })) setReply('')
  }

  async function remove() {
    if (!confirm('Remove this belief from your desk?')) return
    await api(`/beliefs/${id}`, { method: 'DELETE' })
    navigate('/desk', { replace: true })
  }

  if (!data) {
    return error ? <ErrorNote error={error} /> : <Loader2 className="mx-auto mt-16 animate-spin text-dim" />
  }

  const { belief, examinations, replies, nextExamCost, olderHidden } = data
  const examined = examinations.length > 0
  const ent = account?.entitlements
  const costLabel = nextExamCost === 0 ? 'free' : `${nextExamCost} credit${nextExamCost === 1 ? '' : 's'}`

  return (
    <div className="space-y-5">
      <Link to={belief.status === 'filed' ? '/repository' : '/desk'} className="inline-flex items-center gap-1 text-sm text-dim hover:text-bone">
        <ArrowLeft size={16} /> Back
      </Link>

      <div className="plate p-5">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="chip !border-mint-deep/40 !text-bone">{belief.subject}</span>
          <StatusChip b={belief} />
          {belief.usedLine && <span className="chip"><PenLine size={11} /> Rewritten</span>}
        </div>
        <p className="text-2xl font-semibold leading-snug tracking-tight">{belief.text}</p>
        {belief.usedLine && belief.originalText !== belief.text && (
          <p className="mt-3 text-sm text-dim">Originally: “{belief.originalText}”</p>
        )}
      </div>

      <button
        onClick={() => act('examine', '/examine')}
        disabled={busy !== null}
        className={`btn w-full !py-3.5 text-base ${examined ? 'btn-ghost' : 'btn-primary'}`}
      >
        {busy === 'examine' ? (
          <><Loader2 size={18} className="animate-spin" /> Examining…</>
        ) : examined ? (
          <><RotateCw size={18} /> Examine again · {costLabel}</>
        ) : (
          <><Sparkles size={18} /> Examine this belief · {costLabel}</>
        )}
      </button>
      <ErrorNote error={error} />

      {examined && (
        <>
          {examinations.map((x, i) => <ExamStack key={x.id} exam={x} latest={i === 0} />)}
          {olderHidden > 0 && (
            <p className="text-center text-sm text-dim">
              {olderHidden} earlier examination{olderHidden === 1 ? '' : 's'} kept on <Link to="/plans" className="text-mint">Chambers</Link>.
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button onClick={() => act('hold', '/hold')} disabled={busy !== null || belief.status === 'filed'} className={`btn ${belief.status === 'held' ? 'btn-primary' : 'btn-ghost'}`}>
              <Check size={18} /> {belief.status === 'held' ? 'Holding' : 'Hold this'}
            </button>
            <button onClick={() => act('line', '/use-line')} disabled={busy !== null || belief.text === examinations[0].sharperLine} className="btn btn-ghost">
              <PenLine size={18} /> Use this line
            </button>
          </div>
        </>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-dim">Your replies</h2>
        {replies.map((r) => (
          <div key={r.id} className="plate p-4">
            <p className="leading-relaxed">{r.text}</p>
            <p className="mt-1.5 text-xs text-dim">{parseDate(r.createdAt).toLocaleString()}</p>
          </div>
        ))}
        <form onSubmit={sendReply} className="space-y-2">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder={examined ? 'Push back, concede a point, or add what it missed. The next examination reads this.' : 'Add a note to this belief.'}
            className="field resize-none"
          />
          <button className="btn btn-ghost w-full" disabled={busy !== null || !reply.trim()}>Add reply</button>
        </form>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-5">
        {ent?.canFile ? (
          <button onClick={() => act('file', '/file')} disabled={busy !== null || (!examined && belief.status !== 'filed')} className="btn btn-ghost">
            <Archive size={18} /> {belief.status === 'filed' ? 'Take out of repository' : 'File into repository'}
          </button>
        ) : (
          <Link to="/plans" className="text-sm text-dim hover:text-bone"><Archive size={14} className="mr-1 inline" />Filing into the repository is part of Chambers</Link>
        )}
        <button onClick={remove} className="inline-flex items-center gap-1.5 text-sm text-dim hover:text-rose"><Trash2 size={15} /> Remove</button>
      </div>
    </div>
  )
}
