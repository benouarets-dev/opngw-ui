"use client"

import { DrilldownPie } from "@/components/opngw/drilldown-pie"

import { revenueByRegion, usdCompact } from "../dashboards-pro"

/** Revenue by region; click a slice or row to open its countries, the breadcrumb goes back. */
export default function DrilldownPieDemo() {
  return (
    <DrilldownPie
      className="w-full max-w-xl"
      title="Revenue by region"
      data={revenueByRegion}
      formatValue={(v) => usdCompact.format(v)}
    />
  )
}
