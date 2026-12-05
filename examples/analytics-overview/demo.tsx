"use client"

import { AnalyticsOverview } from "@/components/opngw/analytics-overview"

import { LIVE_NOW, queryAnalytics } from "../analytics"

const { metrics } = queryAnalytics({
  range: "30d",
  filters: [],
  granularity: "day",
})

/** The KPI strip of the last 30 days against the 30 days before, with the live count. */
export default function AnalyticsOverviewDemo() {
  return (
    <AnalyticsOverview
      className="w-full"
      metrics={metrics}
      live={LIVE_NOW}
      previousLabel="previous 30 days"
    />
  )
}
