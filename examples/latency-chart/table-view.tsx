"use client"

import { LatencyChart } from "@/components/opngw/latency-chart"

import { hourLabel, hourly } from "../dashboards"

/** German labels and numbers, opened on the table view (the accessible alternative). */
export default function LatencyChartTableView() {
  return (
    <LatencyChart
      className="w-full max-w-3xl"
      title="Latenz"
      description="Letzte 24 Stunden"
      locale="de"
      defaultView="table"
      slo={500}
      data={hourly.map((h) => ({
        at: h.at,
        p50: h.p50,
        p95: h.p95,
        p99: h.p99,
      }))}
      formatX={(at) => hourLabel(Number(at))}
      labels={{
        slo: "Zielwert",
        time: "Zeit",
        viewTable: "Als Tabelle",
        viewChart: "Als Diagramm",
        summary: "{title}, zuletzt: p50 {p50}, p95 {p95}, p99 {p99}",
      }}
    />
  )
}
