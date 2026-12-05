"use client"

import * as React from "react"

import { MultiBarChart } from "@/components/opngw/multi-bar-chart"

import { PLAN_SERIES, revenueByPlan } from "../dashboards-pro"

/** Horizontal stacked bars; click a month to select it (the others dim), as a cross-filter would. */
export default function MultiBarChartHorizontal() {
  const [selected, setSelected] = React.useState<string | null>(null)
  return (
    <MultiBarChart
      className="w-full max-w-2xl"
      title="Revenue by plan, H2"
      description={selected ? `Selected: ${selected}` : "Click a month"}
      orientation="horizontal"
      data={revenueByPlan.slice(6)}
      categoryKey="month"
      series={PLAN_SERIES}
      formatValue={(v) => `€${v}k`}
      showTotals
      selected={selected}
      onSelect={(m) => setSelected((s) => (s === m ? null : m))}
    />
  )
}
