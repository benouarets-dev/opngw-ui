"use client"

import { MultiBarChart } from "@/components/opngw/multi-bar-chart"

import { PLAN_SERIES, revenueByPlan } from "../dashboards-pro"

/** 100% stacked: the share of each plan in the month's revenue. */
export default function MultiBarChartPercent() {
  return (
    <MultiBarChart
      className="w-full max-w-3xl"
      title="Revenue mix"
      description="Share of each plan"
      mode="percent"
      data={revenueByPlan}
      categoryKey="month"
      series={PLAN_SERIES}
      formatValue={(v) => `€${v}k`}
    />
  )
}
