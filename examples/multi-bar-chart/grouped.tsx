"use client"

import { MultiBarChart } from "@/components/opngw/multi-bar-chart"

import { PLAN_SERIES, revenueByPlan } from "../dashboards-pro"

/** Grouped columns to compare the plans side by side, last quarter only. */
export default function MultiBarChartGrouped() {
  return (
    <MultiBarChart
      className="w-full max-w-3xl"
      title="Revenue by plan, Q4"
      description="USD thousands"
      mode="grouped"
      data={revenueByPlan.slice(9)}
      categoryKey="month"
      series={PLAN_SERIES}
      formatValue={(v) => `€${v}k`}
    />
  )
}
