"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"

/** Without `points` the cell is a plain figure and leaves the sparkline out. */
export default function MetricCellNoSeries() {
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card">
      <MetricCell
        label="Availability"
        value="99.92 %"
        tone="success"
        hint="30 days"
      />
    </div>
  )
}
