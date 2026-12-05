"use client"

import { SecurityOverview } from "@/components/opngw/security-overview"

import { securityOverview } from "../security"

const { metrics, timeline, series, threat } = securityOverview()

/** German numbers, dates and country names via `locale="de"`. */
export default function SecurityOverviewGerman() {
  return (
    <SecurityOverview
      className="w-full"
      metrics={metrics}
      timeline={timeline}
      series={series}
      threat={threat}
      locale="de"
    />
  )
}
