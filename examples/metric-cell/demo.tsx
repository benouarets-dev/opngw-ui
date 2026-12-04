"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"

import { hourLabel, hours, number } from "../data"

export default function MetricCellDemo() {
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card">
      <MetricCell
        label="Requests"
        value={number.format(hours.reduce((sum, h) => sum + h.requests, 0))}
        delta={{ text: "12 %", direction: "up", good: true }}
        hint="Last 24 hours"
        points={hours.map((h) => ({
          label: hourLabel(h.at),
          value: h.requests,
          display: number.format(h.requests),
        }))}
      />
    </div>
  )
}
