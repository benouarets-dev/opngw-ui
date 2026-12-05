"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"

import { hourLabel, hours } from "../data"

/** `tone` adds a state icon beside the value and colours the sparkline. */
export default function MetricCellTones() {
  const points = hours.map((h) => ({ label: hourLabel(h.at), value: h.errors }))
  return (
    <div className="grid w-full divide-y rounded-xl border bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      <MetricCell label="Default" value="1,204" points={points} />
      <MetricCell
        label="Success"
        value="99.9 %"
        tone="success"
        points={points}
      />
      <MetricCell
        label="Warning"
        value="2.4 %"
        tone="warning"
        points={points}
      />
      <MetricCell label="Danger" value="12" tone="danger" points={points} />
    </div>
  )
}
