import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { MarkPaths } from '../components/Logo'
import { useAuth } from '../lib/auth'

const STEPS = [
  { title: 'Write one belief', body: 'One sentence. Something you actually think: about work, money, health, people, anything.' },
  { title: 'Get it examined', body: 'RQ comes back with the strongest case against it, the assumptions under it, and where it really holds.' },
  { title: 'Keep a sharper line', body: 'Reply, hold your ground, or take the sharper version. Your desk keeps track of how examined you are.' },
]

export default function Home() {
  const { account } = useAuth()
  return (
    <div className="space-y-16">
      <section className="pt-4">
        <svg viewBox="0 0 128 80" className="h-16 w-[6.5rem]" aria-label="RQ">
          <MarkPaths x={2} y={2} />
        </svg>
        <p className="label mt-10 text-red">File 000 · About RQ</p>
        <h1 className="mt-3 max-w-xl text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-6xl">
          Put what you believe on the record. Then test it.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-dim">
          RQ is not a chatbot and it will not argue with you. You write a belief; it hands back a brief: the other side,
          the assumptions, where it holds, and a better way to say it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={account ? '/new' : '/account?mode=signup&next=/new'} className="btn btn-red">
            Examine a belief <ArrowRight size={16} />
          </Link>
          <Link to={account ? '/desk' : '/account?mode=signin'} className="btn btn-ghost">
            {account ? 'Open your desk' : 'Sign in'}
          </Link>
        </div>
        {!account && <p className="label mt-4">Free to start · 8 credits · 3 sample beliefs</p>}
      </section>

      <section>
        <p className="label border-b border-rule pb-3">How it works</p>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3rem_1fr] gap-2 border-b border-rule py-5">
              <span className="font-mono text-sm text-red">0{i + 1}</span>
              <div>
                <h2 className="text-lg font-bold">{s.title}</h2>
                <p className="mt-1 leading-relaxed text-dim">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <p className="label mb-3">Specimen</p>
        <div className="sheet">
          <div className="flex items-center justify-between border-b border-rule px-5 py-3">
            <span className="label text-red">File 002</span>
            <span className="tag">Money</span>
          </div>
          <p className="px-5 py-5 text-xl font-bold leading-snug">You should never carry a balance on a credit card.</p>
          <dl className="border-t border-rule">
            <div className="grid gap-1 border-b border-rule px-5 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
              <dt className="label text-red">Against</dt>
              <dd className="leading-relaxed text-dim">A 0% offer can be the cheapest short-term borrowing there is, and in a real emergency a card can beat a payday loan.</dd>
            </div>
            <div className="grid gap-1 px-5 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
              <dt className="label text-bone">Sharper line</dt>
              <dd className="font-medium leading-relaxed">Don’t carry a balance at a standard rate on everyday spending; use one only as a planned, short, low-cost bridge.</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="flex items-center justify-between border-t border-rule pt-5">
        <p className="text-dim">Four plans, from free.</p>
        <Link to="/plans" className="btn btn-ghost">See plans <ArrowRight size={16} /></Link>
      </section>
    </div>
  )
}
