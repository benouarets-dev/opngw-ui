"use client"

import { DotPlot } from "@/components/opngw/dot-plot"

/** Several series per row: p50, p95 and p99 latency per region. */
export default function DotPlotSeries() {
  return (
    <DotPlot
      className="w-full max-w-xl"
      title="Latency percentiles"
      formatValue={(v) => `${v} ms`}
      series={[
        { key: "p50", label: "p50" },
        { key: "p95", label: "p95" },
        { key: "p99", label: "p99" },
      ]}
      rows={[
        { key: "fra", label: "eu-central", p50: 42, p95: 120, p99: 240 },
        { key: "dub", label: "eu-west", p50: 48, p95: 135, p99: 290 },
        { key: "iad", label: "us-east", p50: 61, p95: 160, p99: 330 },
        { key: "sfo", label: "us-west", p50: 70, p95: 190, p99: 410 },
      ]}
    />
  )
}
