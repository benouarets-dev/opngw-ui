"use client"

import { TargetBarChart } from "@/components/opngw/multi-bar-chart"

import { teamBacklog } from "../dashboards-pro"

/** Columns with target ticks; lower is better, misses in the second hue. */
export default function MultiBarChartTargets() {
  return (
    <TargetBarChart
      className="w-full max-w-xl"
      title="Open tickets by team"
      description="Against the backlog limit"
      valueLabel="Open"
      targetLabel="Limit"
      data={teamBacklog}
      highlight
      lowerIsBetter
      labels={{ above: "Within limit", below: "Over limit" }}
    />
  )
}
