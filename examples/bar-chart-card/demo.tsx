"use client"

import { BarChartCard } from "@/components/opngw/bar-chart-card"

import { compact, topRoutes } from "../dashboards"

/** A bar list of the busiest routes, values at the end of each bar. */
export default function BarChartCardDemo() {
  return (
    <BarChartCard
      className="w-full max-w-lg"
      title="Top routes"
      description="Requests, last 24 hours"
      valueLabel="Requests"
      data={topRoutes}
      formatValue={(v) => compact.format(v)}
    />
  )
}
