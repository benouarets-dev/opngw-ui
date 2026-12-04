"use client"

import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

import { hourLabel, hours } from "../data"

/** Unstacked lines: every series is drawn from zero on the shared axis. */
export default function TimeSeriesCardLine() {
  return (
    <TimeSeriesCard
      className="w-full"
      title="Latency"
      description="p50 and p95, milliseconds"
      kind="line"
      stacked={false}
      data={hours.map((h) => ({
        at: hourLabel(h.at),
        p50: Math.round(h.p95 * 0.45),
        p95: h.p95,
      }))}
      series={[
        { key: "p50", label: "p50", color: "var(--chart-2)" },
        { key: "p95", label: "p95", color: "var(--chart-4)" },
      ]}
      chartClassName="h-48"
    />
  )
}
