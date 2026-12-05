"use client"

import { DealForecast } from "@/components/opngw/deal-forecast"
import { DEALS, PIPELINES, quota, TODAY, USERS } from "@/examples/crm"

/** Only the chart over eight quarters, for a dashboard tile, without the team filter. */
export default function DealForecastChart() {
  return (
    <DealForecast
      className="w-full"
      deals={DEALS}
      pipelines={PIPELINES}
      users={USERS.slice(0, 7)}
      quotas={(id, period) => quota(id, period)}
      now={TODAY}
      sections={["chart"]}
      chartPeriods={8}
      teamFilter={false}
    />
  )
}
