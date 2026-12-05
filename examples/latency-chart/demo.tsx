"use client"

import { LatencyChart } from "@/components/opngw/latency-chart"

import { hourLabel, hourly } from "../dashboards"

/** p50, p95 and p99 over a day with a 500 ms objective. */
export default function LatencyChartDemo() {
  return (
    <LatencyChart
      className="w-full max-w-3xl"
      title="Latency"
      description="Last 24 hours"
      slo={500}
      data={hourly.map((h) => ({
        at: h.at,
        p50: h.p50,
        p95: h.p95,
        p99: h.p99,
      }))}
      formatX={(at) => hourLabel(Number(at))}
    />
  )
}
