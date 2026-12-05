"use client"

import { StatCard } from "@/components/opngw/stat-card"

import { compact, hourly, KPIS, number } from "../dashboards"

/** A row of KPI tiles with trend, comparison hint and sparkline. */
export default function StatCardDemo() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Requests"
        value={compact.format(KPIS.requests)}
        trend={{ value: "12 %", direction: "up" }}
        hint="vs. previous 24 hours"
        points={hourly.map((h) => h.requests)}
        format={(v) => number.format(v)}
      />
      <StatCard
        label="Errors"
        value={number.format(KPIS.errors)}
        trend={{ value: "8 %", direction: "up", goodDirection: "down" }}
        hint="vs. previous 24 hours"
        points={hourly.map((h) => h.errors)}
      />
      <StatCard
        label="p95 latency"
        value={KPIS.p95}
        unit="ms"
        trend={{ value: "14 ms", direction: "down", goodDirection: "down" }}
        hint="vs. previous 24 hours"
        kind="line"
        points={hourly.map((h) => h.p95)}
      />
      <StatCard
        label="Visitors"
        value={compact.format(KPIS.visitors)}
        trend={{ value: "0 %", direction: "flat" }}
        hint="vs. previous 24 hours"
        href="#"
      />
    </div>
  )
}
