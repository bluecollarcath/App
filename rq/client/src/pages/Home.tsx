import { Link } from 'react-router-dom'
import { ArrowRight, PenLine, ScanSearch, Target } from 'lucide-react'
import { MarkPaths } from '../components/Logo'
import { useAuth } from '../lib/auth'

const STEPS = [
  { icon: PenLine, title: 'Write one belief', body: 'One sentence. Something you actually think: about work, money, health, people, anything.' },
  { icon: ScanSearch, title: 'Get it examined', body: 'RQ comes back with the strongest case against it, the assumptions under it, and where it really holds.' },
  { icon: Target, title: 'Keep a sharper line', body: 'Reply, hold your ground, or take the sharper version. Your desk keeps score of how examined you are.' },
]

export default function Home() {
  const { account } = useAuth()
  return (
    <div className="space-y-14">
      <section className="pt-6 text-center">
        <svg viewBox="0 0 128 80" className="mx-auto h-20 w-32" aria-label="RQ">
          <MarkPaths x={2} y={2} />
        </svg>
        <h1 className="mx-auto mt-8 max-w-xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">
          Find out if what you believe <span className="text-mint">holds up.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-dim">
          RQ is not a chatbot and it will not argue with you. You write a belief; it hands back a brief: the other side,
          the assumptions, where it holds, and a better way to say it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={account ? '/new' : '/account?mode=signup&next=/new'} className="btn btn-primary">
            Examine a belief <ArrowRight size={18} />
          </Link>
          <Link to={account ? '/desk' : '/account?mode=signin'} className="btn btn-ghost">
            {account ? 'Open your desk' : 'Sign in'}
          </Link>
        </div>
        {!account && <p className="mt-3 text-sm text-dim">Free to start: 8 credits and three sample beliefs.</p>}
      </section>

      <section>
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-dim">How it works</p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="plate p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint/15 text-mint"><s.icon size={18} /></span>
                <span className="font-mono text-sm text-dim">0{i + 1}</span>
              </div>
              <h2 className="mt-4 font-semibold">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-dim">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-dim">What comes back</p>
        <div className="plate overflow-hidden">
          <div className="border-b border-edge p-5">
            <span className="chip">Money</span>
            <p className="mt-2 text-lg font-medium">“You should never carry a balance on a credit card.”</p>
          </div>
          <div className="grid gap-px bg-edge sm:grid-cols-2">
            <div className="bg-plate p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose">The other side</p>
              <p className="mt-2 text-sm leading-relaxed text-dim">A 0% offer can be the cheapest short-term borrowing there is, and in a real emergency a card can beat a payday loan.</p>
            </div>
            <div className="bg-plate p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-mint">Sharper line</p>
              <p className="mt-2 text-sm leading-relaxed text-bone">Don’t carry a balance at a standard rate on everyday spending; use one only as a planned, short, low-cost bridge.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="text-center">
        <Link to="/plans" className="text-sm font-medium text-mint hover:underline">See plans and credits →</Link>
      </section>
    </div>
  )
}
