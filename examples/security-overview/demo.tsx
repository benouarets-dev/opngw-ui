"use client"

import { SecurityOverview } from "@/components/opngw/security-overview"

import { securityOverview } from "../security"

const { metrics, timeline, series, threat } = securityOverview()

/** KPIs of the last 7 days, a 14-day attack timeline stacked by scenario and the threat level. */
export default function SecurityOverviewDemo() {
  return (
    <SecurityOverview
      className="w-full"
      metrics={metrics}
      timeline={timeline}
      series={series}
      threat={threat}
    />
  )
}
