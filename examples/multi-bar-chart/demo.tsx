"use client"

import { MultiBarChart } from "@/components/opngw/multi-bar-chart"

import { PLAN_SERIES, revenueByPlan } from "../dashboards-pro"

/** Revenue by plan per month, stacked, with the total over each column; click a legend entry to hide a plan. */
export default function MultiBarChartDemo() {
  return (
    <MultiBarChart
      className="w-full max-w-3xl"
      title="Revenue by plan"
      description="USD thousands, 2026"
      data={revenueByPlan}
      categoryKey="month"
      series={PLAN_SERIES}
      formatValue={(v) => `$${v}k`}
      showTotals
    />
  )
}
