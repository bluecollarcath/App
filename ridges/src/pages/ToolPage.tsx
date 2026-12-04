import type { ComponentType } from 'react'
import { useParams } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Disclaimer } from '../components/ui'
import { toolById } from '../data/tools'
import { PremiumGate } from '../components/Paywall'
import Payoff from './tools/Payoff'
import Float from './tools/Float'
import Utilization from './tools/Utilization'
import Rewards from './tools/Rewards'
import Zero from './tools/Zero'
import Spread from './tools/Spread'
import TrueApr from './tools/TrueApr'
import HeadStart from './tools/HeadStart'

const views: Record<string, ComponentType> = {
  payoff: Payoff,
  float: Float,
  utilization: Utilization,
  rewards: Rewards,
  zero: Zero,
  spread: Spread,
  apr: TrueApr,
  headstart: HeadStart,
}

export default function ToolPage() {
  const { toolId = '' } = useParams()
  const tool = toolById(toolId)
  const View = views[toolId]
  if (!tool || !View) return <Screen title="Not found" back="/tools">That tool doesn’t exist.</Screen>
  return (
    <Screen title={tool.name} subtitle={tool.blurb} back="/tools">
      <PremiumGate locked={!tool.free} what={`The ${tool.name}`}>
        <View />
      </PremiumGate>
      <Disclaimer />
    </Screen>
  )
}
