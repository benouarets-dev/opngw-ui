"use client"

import { SparklineTable } from "@/components/opngw/sparkline-table"

import { revenueByPlan, usd } from "../dashboards-pro"

const plans = (["starter", "pro", "business", "enterprise"] as const).map(
  (k) => ({
    key: k,
    label: k[0].toUpperCase() + k.slice(1),
    values: revenueByPlan.map((r) => r[k] * 1000),
  })
)

/** Plans with a line sparkline, the year's revenue and its growth. */
export default function SparklineTableProducts() {
  return (
    <SparklineTable
      className="w-full max-w-3xl"
      title="Revenue by plan"
      rows={plans}
      rowKey={(p) => p.key}
      columns={[
        { kind: "text", key: "plan", label: "Plan", value: (p) => p.label },
        {
          kind: "sparkline",
          key: "trend",
          label: "2026",
          values: (p) => p.values,
        },
        {
          kind: "number",
          key: "total",
          label: "Revenue",
          value: (p) => p.values.reduce((a, b) => a + b, 0),
          format: (v) => usd.format(v),
        },
        {
          kind: "delta",
          key: "growth",
          label: "Growth",
          value: (p) => p.values[11] / p.values[0] - 1,
        },
      ]}
    />
  )
}
