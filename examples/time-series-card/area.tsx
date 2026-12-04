"use client"

import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

import { hourLabel, hours } from "../data"

export default function TimeSeriesCardArea() {
  return (
    <TimeSeriesCard
      className="w-full"
      title="p95 latency"
      kind="area"
      data={hours.map((h) => ({ at: hourLabel(h.at), p95: h.p95 }))}
      series={[{ key: "p95", label: "p95 (ms)", color: "var(--chart-2)" }]}
      chartClassName="h-48"
    />
  )
}
