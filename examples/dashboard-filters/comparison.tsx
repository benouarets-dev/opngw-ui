"use client"

import {
  ComparisonToggle,
  CrossFilterProvider,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"

import { pct, usd } from "../dashboards-pro"

const CURRENT = 1_284_000
const PREVIOUS = { previous: 1_191_000, year: 962_000 }

function Kpi() {
  const { comparison } = useCrossFilter()
  const base = comparison === "none" ? null : PREVIOUS[comparison]
  const change = base ? (CURRENT - base) / base : null
  return (
    <div className="flex flex-col gap-1 rounded-xl border p-4">
      <span className="text-sm text-muted-foreground">Revenue, Q4</span>
      <span className="text-3xl font-semibold tabular-nums">
        {usd.format(CURRENT)}
      </span>
      {base !== null && change !== null && (
        <span className="text-sm text-muted-foreground tabular-nums">
          <span className="text-success">▲ {pct.format(change)}</span> vs.{" "}
          {usd.format(base)}
        </span>
      )}
    </div>
  )
}

/** The comparison-period toggle on its own, driving a KPI through the provider. */
export default function DashboardFiltersComparison() {
  return (
    <CrossFilterProvider defaultComparison="previous">
      <div className="flex w-full max-w-md flex-col gap-3">
        <ComparisonToggle className="self-start" />
        <Kpi />
      </div>
    </CrossFilterProvider>
  )
}
