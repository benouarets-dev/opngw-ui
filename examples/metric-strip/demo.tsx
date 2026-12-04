"use client"

import { MetricCell } from "@/registry/opngw/metric-cell"
import { MetricStrip } from "@/registry/opngw/metric-strip"

import { hourLabel, hours, number } from "../data"

export default function MetricStripDemo() {
  const requests = hours.reduce((sum, h) => sum + h.requests, 0)
  const errors = hours.reduce((sum, h) => sum + h.errors, 0)
  return (
    <MetricStrip
      title="Metrics"
      period="Last 24 hours"
      href="#"
      hrefLabel="Open traffic"
      footer="From the traffic log."
    >
      <MetricCell
        label="Requests"
        value={number.format(requests)}
        delta={{ text: "12 %", direction: "up", good: true }}
        points={hours.map((h) => ({
          label: hourLabel(h.at),
          value: h.requests,
          display: number.format(h.requests),
        }))}
      />
      <MetricCell
        label="Server errors"
        value={number.format(errors)}
        hint={`${number.format((errors / requests) * 100)} % of requests`}
        tone="danger"
        delta={{ text: "4 %", direction: "up", good: false }}
        points={hours.map((h) => ({
          label: hourLabel(h.at),
          value: h.errors,
          display: number.format(h.errors),
        }))}
      />
      <MetricCell
        label="p95 latency"
        value="182 ms"
        points={hours.map((h) => ({
          label: hourLabel(h.at),
          value: h.p95,
          display: `${h.p95} ms`,
        }))}
      />
    </MetricStrip>
  )
}
