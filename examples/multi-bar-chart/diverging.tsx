"use client"

import { DivergingBarChart } from "@/components/opngw/multi-bar-chart"

import { nrrChange } from "../dashboards-pro"

/** Diverging bars: change of net revenue retention against last year, in points. */
export default function MultiBarChartDiverging() {
  return (
    <DivergingBarChart
      className="w-full max-w-xl"
      title="NRR change by segment"
      description="Points against 2025"
      valueLabel="Change"
      data={[...nrrChange].sort((a, b) => b.value - a.value)}
      formatValue={(v) => `${v > 0 ? "+" : ""}${v.toFixed(1)} pt`}
      labels={{ above: "Improved", below: "Declined" }}
    />
  )
}
