"use client"

import { SecurityOverview } from "@/components/opngw/security-overview"

import { securityOverview } from "../security"

const { metrics, series, threat } = securityOverview()

/** While the figures load: skeletons in the KPI tiles and the attack timeline. */
export default function SecurityOverviewLoading() {
  return (
    <SecurityOverview
      className="w-full"
      metrics={metrics}
      timeline={[]}
      series={series}
      threat={threat}
      loading
    />
  )
}
