"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"
import { MetricStrip } from "@/registry/opngw/metric-strip"

import { hourLabel, hours } from "../data"

/** Mixed cells: a series, a figure without one, and a series where nothing was measured. */
export default function MetricStripStates() {
  return (
    <MetricStrip
      title="Cache"
      period="Last hour"
      footer="Hit ratio of the edge cache."
    >
      <MetricCell
        label="Hit ratio"
        value="94 %"
        tone="success"
        points={hours.map((h) => ({
          label: hourLabel(h.at),
          value: 90 + (h.requests % 7),
          display: `${90 + (h.requests % 7)} %`,
        }))}
      />
      <MetricCell label="Availability" value="99.92 %" tone="success" />
      <MetricCell
        label="Purges"
        value="–"
        points={hours.map((h) => ({ label: hourLabel(h.at), value: null }))}
      />
    </MetricStrip>
  )
}
