"use client"

import { ComboChart } from "@/components/opngw/combo-chart"

import { signups } from "../dashboards-pro"

/** Signups as columns and activations as a line, both counts on one axis; hide a series in the legend. */
export default function ComboChartDemo() {
  return (
    <ComboChart
      className="w-full max-w-3xl"
      title="Signups and activations"
      description="Accounts per month, 2026"
      data={signups}
      categoryKey="month"
      series={[
        { key: "signups", label: "Signups", type: "bar" },
        { key: "activated", label: "Activated", type: "line" },
      ]}
    />
  )
}
