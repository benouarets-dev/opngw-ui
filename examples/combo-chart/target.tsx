"use client"

import { ComboChart } from "@/components/opngw/combo-chart"

import { signups } from "../dashboards-pro"

/** Actuals against a dashed plan line with dots: the plan is the same unit, so one axis. */
export default function ComboChartTarget() {
  return (
    <ComboChart
      className="w-full max-w-3xl"
      title="Signups against plan"
      data={signups}
      categoryKey="month"
      showDots
      curve="linear"
      series={[
        { key: "signups", label: "Signups", type: "bar" },
        {
          key: "target",
          label: "Plan",
          type: "line",
          dashed: true,
          color: "var(--foreground)",
        },
      ]}
    />
  )
}
