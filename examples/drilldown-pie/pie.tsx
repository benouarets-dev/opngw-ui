"use client"

import { DrilldownPie } from "@/components/opngw/drilldown-pie"

import { revenueByRegion, usdCompact } from "../dashboards-pro"

/** A full pie opened at EMEA. */
export default function DrilldownPiePie() {
  return (
    <DrilldownPie
      className="w-full max-w-xl"
      title="Revenue, EMEA"
      variant="pie"
      defaultPath={["emea"]}
      data={revenueByRegion}
      formatValue={(v) => usdCompact.format(v)}
    />
  )
}
