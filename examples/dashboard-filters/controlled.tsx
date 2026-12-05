"use client"

import * as React from "react"

import {
  type CrossFilters,
  CrossFilterProvider,
  DashboardFilterBar,
} from "@/components/opngw/dashboard-filters"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"

import { salesDimensions } from "../dashboards-pro"

/**
 * Controlled filters (keep them in the URL): the bar starts with a time range picker, the state
 * is shown as the query string it would write. No comparison toggle.
 */
export default function DashboardFiltersControlled() {
  const [range, setRange] = React.useState("24h")
  const [filters, setFilters] = React.useState<CrossFilters>({
    region: ["EMEA"],
    category: ["Software", "Services"],
  })
  const query = new URLSearchParams(
    Object.entries(filters).map(([k, v]) => [k, v.join(",")])
  ).toString()
  return (
    <CrossFilterProvider value={filters} onChange={setFilters}>
      <div className="flex w-full max-w-4xl flex-col gap-3">
        <DashboardFilterBar
          dimensions={salesDimensions}
          comparison={false}
          start={<TimeRangePicker value={range} onValueChange={setRange} />}
        />
        <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs">
          ?{query}
        </code>
      </div>
    </CrossFilterProvider>
  )
}
