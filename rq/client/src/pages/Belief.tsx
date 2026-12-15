import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { api, parseDate, type Account, type BeliefDetail, type Examination } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorNote, statusText } from '../components/ui'

/** An examination: the other side as a plum band, then assumptions, where it holds, and the sharper line. */
function ExamBrief({ exam, latest }: { exam: Examination; latest: boolean }) {
  return (
    <article className={latest ? '' : 'opacity-60'}>
      {!latest && (
        <p className="mb-3 text-sm text-mute">
          Earlier examination, {parseDate(exam.createdAt).toLocaleDateString()}, of “{exam.beliefText}”
        </p>
      )}
      <section className="bleed bg-plum py-8 text-cream">
        <p className="serif text-sm italic text-tang">the other side</p>
        <p className="serif mt-2 text-[1.3rem] leading-relaxed">{exam.otherSide}</p>
      </section>
      <section className="border-b border-line py-7">
        <p className="kicker">it assumes</p>
        <ol className="mt-3 space-y-3">
          {exam.assumptions.map((a, i) => (
            <li key={a} className="grid grid-cols-[2rem_1fr] leading-relaxed">
              <span className="serif text-xl leading-6 text-tang">{i + 1}</span>
              <span>{a}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="py-7">
        <p className="kicker">it holds where</p>
        <p className="mt-2 leading-relaxed">{exam.whereItHolds}</p>
      </section>
      <section className="bleed bg-sand-2 py-8">
        <p className="serif text-sm italic text-tang">a sharper line</p>
        <p className="serif mt-2 text-[1.45rem] font-semibold leading-snug">{exam.sharperLine}</p>
      </section>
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
    return error ? <ErrorNote error={error} /> : <p className="serif mt-16 text-center italic text-mute">Opening…</p>
  }

  const { belief, examinations, replies, nextExamCost, olderHidden } = data
  const examined = examinations.length > 0
  const ent = account?.entitlements
  const costLabel = nextExamCost === 0 ? 'free' : `${nextExamCost} credit${nextExamCost === 1 ? '' : 's'}`
  const back = belief.status === 'filed' ? '/repository' : '/desk'

  return (
    <div>
      <Link to={back} className="inline-flex items-center gap-1.5 text-sm font-bold text-mute hover:text-plum">
        <ArrowLeft size={16} /> {belief.status === 'filed' ? 'Repository' : 'Desk'}
      </Link>

      <header className="mt-6 pb-7">
        <p className="meta">
          No. {belief.no} · {belief.subject} · <span className="text-plum">{statusText(belief)}</span>
          {belief.sample && ' · Sample'}
        </p>
        <h1 className="serif mt-3 text-[2.2rem] font-semibold leading-[1.1] tracking-tight">{belief.text}</h1>
        {belief.usedLine && belief.originalText !== belief.text && (
          <p className="serif mt-4 italic text-mute">
            You first wrote: <span className="line-through decoration-tang decoration-2">{belief.originalText}</span>
          </p>
        )}
      </header>

      <button
        onClick={() => act('examine', '/examine')}
        disabled={busy !== null}
        className={`btn w-full !py-4 text-base ${examined ? 'btn-line' : 'btn-tang'}`}
      >
        {busy === 'examine' ? (
          <><Loader2 size={18} className="animate-spin" /> Examining…</>
        ) : examined ? (
          <>Examine again · {costLabel}</>
        ) : (
          <>Examine this belief · {costLabel}</>
        )}
      </button>
      <div className="mt-4"><ErrorNote error={error} /></div>

      {examined && (
        <div className="mt-6 space-y-10">
          {examinations.map((x, i) => <ExamBrief key={x.id} exam={x} latest={i === 0} />)}
          {olderHidden > 0 && (
            <p className="text-sm text-mute">
              {olderHidden} earlier examination{olderHidden === 1 ? ' is' : 's are'} kept on{' '}
              <Link to="/plans" className="font-bold text-tang underline">Chambers</Link>.
            </p>
          )}
        </div>
      )}

      {examined && (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            onClick={() => act('hold', '/hold')}
            disabled={busy !== null || belief.status === 'filed'}
            className={`btn ${belief.status === 'held' ? 'btn-ink' : 'btn-line'}`}
          >
            {belief.status === 'held' ? 'Holding it' : 'Hold this'}
          </button>
          <button
            onClick={() => act('line', '/use-line')}
            disabled={busy !== null || belief.text === examinations[0].sharperLine}
            className="btn btn-line"
          >
            Use this line
          </button>
        </div>
      )}

      <section className="mt-12">
        <p className="kicker">your replies</p>
        <div className="mt-3 space-y-4">
          {replies.map((r) => (
            <div key={r.id} className="border-l-[3px] border-plum pl-4">
              <p className="serif text-lg leading-relaxed">{r.text}</p>
              <p className="mt-1 text-xs text-mute">{parseDate(r.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
        <form onSubmit={sendReply} className="mt-4 space-y-3">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder={examined ? 'Push back, concede a point, or add what it missed. The next examination reads this.' : 'Add a note to this belief.'}
            className="field resize-none"
          />
          <button className="btn btn-line w-full" disabled={busy !== null || !reply.trim()}>Add reply</button>
        </form>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        {ent?.canFile ? (
          <button
            onClick={() => act('file', '/file')}
            disabled={busy !== null || (!examined && belief.status !== 'filed')}
            className="btn btn-line"
          >
            {belief.status === 'filed' ? 'Take out of the repository' : 'File in the repository'}
          </button>
        ) : (
          <Link to="/plans" className="text-sm text-mute hover:text-plum">
            Filing in the repository is part of <span className="font-bold text-tang">Chambers</span>
          </Link>
        )}
        <button onClick={remove} className="text-sm font-bold text-mute hover:text-tang">Remove</button>
      </div>
    </div>
  )
}
