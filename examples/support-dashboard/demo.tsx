"use client"

import {
  AgentLeaderboard,
  ChannelBreakdown,
  SlaComplianceWidget,
  SupportKpis,
  TicketVolumeChart,
} from "@/components/opngw/support-dashboard"
import {
  CHANNEL_SPLIT,
  LEADERBOARD,
  METRICS,
  PREVIOUS_METRICS,
  SPARKLINES,
  VOLUME,
} from "@/examples/support"

/**
 * The support dashboard widgets: KPIs with trends, ticket volume (bars or lines), SLA gauges,
 * tickets by channel and the agents' leaderboard.
 */
export default function SupportDashboardDemo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <SupportKpis
        metrics={METRICS}
        previous={PREVIOUS_METRICS}
        sparklines={SPARKLINES}
        className="2xl:grid-cols-3"
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <TicketVolumeChart data={VOLUME} className="lg:col-span-2" />
        <SlaComplianceWidget firstResponse={0.95} resolution={0.87} />
        <ChannelBreakdown data={CHANNEL_SPLIT} />
        <AgentLeaderboard agents={LEADERBOARD} className="lg:col-span-2" />
      </div>
    </div>
  )
}
