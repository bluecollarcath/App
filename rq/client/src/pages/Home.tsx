import { Link } from 'react-router-dom'
import { SITE } from '../lib/site'
import { ArrowRight } from 'lucide-react'
import { Mark } from '../components/Logo'
import { useAuth } from '../lib/auth'

const STEPS = [
  { title: 'Say what you believe', body: 'One sentence. Something you actually think: about work, money, health, people, anything.' },
  { title: 'Hear the other side', body: 'RQ comes back with the strongest case against it, the assumptions underneath it, and where it really holds.' },
  { title: 'Argue it out', body: 'Push back and RQ answers, point for point. It holds its ground until you’ve actually answered it, and concedes only what you’ve earned.' },
  { title: 'Keep the better sentence', body: 'Hold your belief, or take the sharper line. Your desk shows how far you’ve worked things through.' },
]

export default function Home() {
  const { account } = useAuth()
  return (
    <div className="space-y-16">
      <section className="pt-2">
        <Mark height={64} />
        <h1 className="serif mt-10 max-w-xl text-[2.9rem] font-semibold leading-[1.02] tracking-tight sm:text-[3.6rem]">
          Say what you believe. <em className="font-normal text-tang">Then hear the other side.</em>
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-mute">
          RQ takes the other side, and it argues back. Write a belief in one sentence, get the strongest case against
          it, then make your case. It won’t just agree with you.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={account || SITE ? '/new' : '/account?mode=signup&next=/new'} className="btn btn-ink">
            Examine a belief <ArrowRight size={17} />
          </Link>
          <Link to={account || SITE ? '/desk' : '/account?mode=signin'} className="btn btn-line">
            {account || SITE ? 'Open your desk' : 'Sign in'}
          </Link>
        </div>
        {!account && <p className="mt-4 text-sm text-mute">Free to start, with 8 credits and three sample beliefs.</p>}
      </section>

      <section>
        <p className="kicker">how it works</p>
        <ol className="mt-3 border-t border-line">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[3.2rem_1fr] border-b border-line py-6">
              <span className="serif text-4xl font-light leading-none text-tang">{i + 1}</span>
              <div>
                <h2 className="serif text-xl font-semibold">{s.title}</h2>
                <p className="mt-1.5 leading-relaxed text-mute">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <p className="kicker">for example</p>
        <p className="serif mt-2 text-[1.7rem] font-semibold leading-tight">“You should never carry a balance on a credit card.”</p>
        <div className="bleed mt-6 bg-plum py-7 text-cream">
          <p className="serif text-sm italic text-tang">the other side</p>
          <p className="serif mt-2 text-xl leading-relaxed">
            A 0% offer can be the cheapest short-term borrowing there is, and in a real emergency a card can beat a payday loan.
          </p>
        </div>
        <div className="bleed bg-sand-2 py-7">
          <p className="serif text-sm italic text-tang">a sharper line</p>
          <p className="serif mt-2 text-xl font-semibold leading-snug">
            Don’t carry a balance at a standard rate on everyday spending; use one only as a planned, short, low-cost bridge.
          </p>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p className="serif text-xl">Four plans, starting free.</p>
        <Link to="/plans" className="btn btn-line">See plans <ArrowRight size={17} /></Link>
      </section>
    </div>
  )
}
