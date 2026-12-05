"use client"

import { ComboChart } from "@/components/opngw/combo-chart"

import { revenueByPlan } from "../dashboards-pro"

const rows = revenueByPlan.map((r) => ({
  ...r,
  total: r.starter + r.pro + r.business + r.enterprise,
  selfServe: r.starter + r.pro,
}))

/** Stacked revenue by plan with the self-serve subtotal as a line, all in USD thousands. */
export default function ComboChartStacked() {
  return (
    <ComboChart
      className="w-full max-w-3xl"
      title="Revenue and self-serve share"
      description="USD thousands"
      data={rows}
      categoryKey="month"
      stackBars
      formatValue={(v) => `$${v}k`}
      series={[
        { key: "business", label: "Business", type: "bar" },
        { key: "enterprise", label: "Enterprise", type: "bar" },
        { key: "selfServe", label: "Self-serve (Starter + Pro)", type: "line" },
      ]}
    />
  )
}
