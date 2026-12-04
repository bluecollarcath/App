import { Screen } from '../components/Screen'
import { Notice } from '../components/ui'

export default function About() {
  return (
    <Screen title="Why “Ridges”?" back="/me">
      <div className="mb-6 flex flex-col items-center gap-4">
        <img src="/brand/emblem.png" alt="" className="h-28 w-28 drop-shadow-md" />
        <img src="/brand/wordmark.png" alt="Ridges — Finance, Clarity, Growth" className="w-64 max-w-full" />
      </div>
      <div className="space-y-4 leading-relaxed">
        <p>
          Look at the edge of a quarter or a dime. Those ridges — called <em>reeding</em> — aren’t decoration.
        </p>
        <p>
          When coins were made of real silver and gold, people would shave tiny slivers off the edges and keep the
          metal. Each coin still looked like a coin, but it was quietly worth less. Mints added ridges to the edge so
          anyone could see at a glance if a coin had been clipped.
        </p>
        <p>
          Your money gets shaved the same way today: interest you didn’t need to pay, fees you didn’t notice, savings
          losing ground to inflation, taxes you didn’t have to owe. None of it is dramatic. It’s a sliver at a time.
        </p>
        <p className="font-medium">
          Ridges teaches you to guard the edge of every dollar — and to use the same edges the wealthy use to make their
          money grow.
        </p>
        <Notice tone="example" title="Fun fact">
          A U.S. quarter has 119 ridges and a dime has 118. They haven’t contained silver since 1965, but the ridges
          stayed. Pennies and nickels are smooth — their metal was never worth shaving.
        </Notice>
      </div>
    </Screen>
  )
}
