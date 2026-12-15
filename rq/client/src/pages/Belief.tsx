import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, ArrowLeft, Check, Loader2, PenLine, RotateCw, Trash2 } from 'lucide-react'
import { api, parseDate, type Account, type BeliefDetail, type Examination } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorNote, StatusTag, fileNo } from '../components/ui'

function ExamSheet({ exam, latest, no }: { exam: Examination; latest: boolean; no: number }) {
  const row = 'grid gap-1.5 border-b border-rule px-5 py-5 last:border-b-0 sm:grid-cols-[8.5rem_1fr] sm:gap-5'
  return (
    <article className={`sheet ${latest ? '' : 'opacity-60'}`}>
      <header className="flex items-center justify-between gap-3 border-b border-rule px-5 py-3">
        <span className="label text-red">Examination {fileNo(no)}</span>
        <span className="label">{parseDate(exam.createdAt).toLocaleDateString()}</span>
      </header>
      {!latest && <p className="border-b border-rule px-5 py-3 text-sm text-dim">Of: “{exam.beliefText}”</p>}
      <dl>
        <div className={row}>
          <dt className="label text-red">Against</dt>
          <dd className="leading-relaxed">{exam.otherSide}</dd>
        </div>
        <div className={row}>
          <dt className="label">Assumes</dt>
          <dd>
            <ol className="space-y-2">
              {exam.assumptions.map((a, i) => (
                <li key={a} className="grid grid-cols-[1.6rem_1fr] leading-relaxed">
                  <span className="font-mono text-xs leading-6 text-dim">{String.fromCharCode(97 + i)}.</span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </dd>
        </div>
        <div className={row}>
          <dt className="label">Holds where</dt>
          <dd className="leading-relaxed">{exam.whereItHolds}</dd>
        </div>
        <div className={`${row} border-l-4 border-l-red`}>
          <dt className="label text-bone">Sharper line</dt>
          <dd className="text-lg font-bold leading-snug">{exam.sharperLine}</dd>
        </div>
      </dl>
    </article>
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
    return error ? <ErrorNote error={error} /> : <p className="label mt-16 text-center">Retrieving file…</p>
  }

  const { belief, examinations, replies, nextExamCost, olderHidden } = data
  const examined = examinations.length > 0
  const ent = account?.entitlements
  const costLabel = nextExamCost === 0 ? 'free' : `${nextExamCost} credit${nextExamCost === 1 ? '' : 's'}`

  return (
    <div className="space-y-5">
      <Link to={belief.status === 'filed' ? '/repository' : '/desk'} className="label inline-flex items-center gap-1.5 hover:text-bone">
        <ArrowLeft size={14} /> Back to {belief.status === 'filed' ? 'repository' : 'desk'}
      </Link>

      <div className="border-b border-rule pb-6">
        <p className="label mb-3 text-red">File {fileNo(belief.no)}</p>
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="tag">{belief.subject}</span>
          <StatusTag b={belief} />
          {belief.usedLine && <span className="tag">Rewritten</span>}
          {belief.sample && <span className="tag">Sample</span>}
        </div>
        <p className="text-[1.9rem] font-bold leading-[1.12] tracking-tight">{belief.text}</p>
        {belief.usedLine && belief.originalText !== belief.text && (
          <p className="mt-4 font-mono text-xs leading-relaxed text-dim">
            <span className="line-through decoration-red">{belief.originalText}</span>
          </p>
        )}
      </div>

      <button
        onClick={() => act('examine', '/examine')}
        disabled={busy !== null}
        className={`btn w-full !py-4 ${examined ? 'btn-ghost' : 'btn-red'}`}
      >
        {busy === 'examine' ? (
          <><Loader2 size={18} className="animate-spin" /> Examining…</>
        ) : examined ? (
          <><RotateCw size={18} /> Examine again · {costLabel}</>
        ) : (
          <>Examine this belief · {costLabel}</>
        )}
      </button>
      <ErrorNote error={error} />

      {examined && (
        <>
          {examinations.map((x, i) => <ExamSheet key={x.id} exam={x} latest={i === 0} no={examinations.length - i + olderHidden} />)}
          {olderHidden > 0 && (
            <p className="font-mono text-xs text-dim">
              {olderHidden} earlier examination{olderHidden === 1 ? '' : 's'} kept on <Link to="/plans" className="text-red underline">Chambers</Link>.
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 [&>.btn]:!px-2 [&>.btn]:!tracking-[0.08em]">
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
        <h2 className="label border-b border-rule pb-3">Your replies · {replies.length}</h2>
        {replies.map((r) => (
          <div key={r.id} className="border-l-2 border-rule pl-4">
            <p className="leading-relaxed">{r.text}</p>
            <p className="label mt-1.5">{parseDate(r.createdAt).toLocaleString()}</p>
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

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
        {ent?.canFile ? (
          <button onClick={() => act('file', '/file')} disabled={busy !== null || (!examined && belief.status !== 'filed')} className="btn btn-ghost">
            <Archive size={18} /> {belief.status === 'filed' ? 'Take out of repository' : 'File into repository'}
          </button>
        ) : (
          <Link to="/plans" className="label hover:text-bone"><Archive size={13} className="mr-1.5 inline" />Filing is part of Chambers</Link>
        )}
        <button onClick={remove} className="label inline-flex items-center gap-1.5 hover:text-red"><Trash2 size={13} /> Remove</button>
      </div>
    </div>
  )
}
