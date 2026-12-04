"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"

import { hourLabel, hours } from "../data"

/** Every point is `null`: a faint flat line with the "No data" pill. */
export default function MetricCellNoData() {
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card">
      <MetricCell
        label="Cache hits"
        value="–"
        points={hours.map((h) => ({ label: hourLabel(h.at), value: null }))}
      />
    </div>
  )
}
