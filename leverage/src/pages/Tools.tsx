import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Screen } from '../components/Screen'
import { Card, Disclaimer } from '../components/ui'
import { tools } from '../data/tools'
import { stages } from '../data/readiness'
import { LockBadge } from '../components/Paywall'
import { useSubscription } from '../lib/subscription'

export default function Tools() {
  const { premium } = useSubscription()
  return (
    <Screen title="Tools" subtitle="Run the numbers before you move real money.">
      <div className="space-y-2">
        {tools.map((t) => {
          const Icon = t.icon
          return (
            <Link key={t.id} to={`/tools/${t.id}`} className="block active:opacity-80">
              <Card className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-light text-emerald-dark">
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{t.name}</h3>
                    {!t.free && !premium && <LockBadge />}
                  </div>
                  <p className="text-sm text-ink-soft">{t.blurb}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-gold">Stage {t.stage}: {stages[t.stage].name}</p>
                </div>
                <ChevronRight size={18} className="text-ink-soft" />
              </Card>
            </Link>
          )
        })}
      </div>
      <Disclaimer />
    </Screen>
  )
}
