"use client"

import { SmallMultiples } from "@/components/opngw/small-multiples"

import { revenueByPlan, MONTHS } from "../dashboards-pro"

/** Column multiples, one per plan, four across. */
export default function SmallMultiplesBars() {
  return (
    <SmallMultiples
      className="w-full max-w-4xl"
      title="Revenue per plan"
      kind="bar"
      columns={4}
      x={MONTHS}
      formatValue={(v) => `€${v}k`}
      panels={(["starter", "pro", "business", "enterprise"] as const).map(
        (k) => ({
          key: k,
          label: k[0].toUpperCase() + k.slice(1),
          values: revenueByPlan.map((r) => r[k]),
        })
      )}
    />
  )
}
