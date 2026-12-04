"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"

import { hourLabel, hours } from "../data"

/** The arrow follows `direction`, the colour follows `good`. */
export default function MetricCellDeltas() {
  const points = hours.map((h) => ({
    label: hourLabel(h.at),
    value: h.p95,
    display: `${h.p95} ms`,
  }))
  return (
    <div className="grid w-full divide-y rounded-xl border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      <MetricCell
        label="p95 latency"
        value="182 ms"
        delta={{ text: "8 %", direction: "down", good: true }}
        hint="Faster than yesterday"
        points={points}
      />
      <MetricCell
        label="p95 latency"
        value="214 ms"
        delta={{ text: "17 %", direction: "up", good: false }}
        hint="Slower than yesterday"
        points={points}
      />
    </div>
  )
}
