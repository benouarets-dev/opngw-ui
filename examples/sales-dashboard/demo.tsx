"use client"

import {
  ActivitiesPerRepWidget,
  ConversionFunnelWidget,
  LeaderboardWidget,
  PipelineByStageWidget,
  SalesKpis,
  WonLostWidget,
} from "@/components/opngw/sales-dashboard"
import {
  ACTIVITIES,
  DEALS,
  FUNNEL_STEPS,
  PIPELINES,
  TODAY,
  USERS,
} from "@/examples/crm"

const FROM = "2026-08-20"

/** Every widget: KPIs with trends, pipeline by stage, won and lost per month, activities per rep, the leaderboard and the conversion funnel. */
export default function SalesDashboardDemo() {
  const reps = USERS.slice(0, 7)
  return (
    <div className="grid w-full gap-4">
      <SalesKpis deals={DEALS} pipelines={PIPELINES} now={TODAY} />
      <div className="grid gap-4 lg:grid-cols-2">
        <PipelineByStageWidget deals={DEALS} pipeline={PIPELINES[0]!} />
        <WonLostWidget deals={DEALS} pipelines={PIPELINES} now={TODAY} />
        <ActivitiesPerRepWidget
          activities={ACTIVITIES}
          users={reps}
          from={FROM}
        />
        <LeaderboardWidget
          deals={DEALS}
          pipelines={PIPELINES}
          activities={ACTIVITIES}
          users={reps}
          from={FROM}
        />
      </div>
      <ConversionFunnelWidget steps={FUNNEL_STEPS} />
    </div>
  )
}
