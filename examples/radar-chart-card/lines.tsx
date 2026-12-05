"use client"

import { RadarChartCard } from "@/components/opngw/radar-chart-card"

import { planScores } from "../dashboards-pro"

/** Outlines with dots on a circular grid. */
export default function RadarChartCardLines() {
  return (
    <RadarChartCard
      className="w-full max-w-lg"
      title="Plan comparison"
      variant="lines"
      grid="circle"
      showDots
      data={planScores}
      axisKey="axis"
      series={[
        { key: "starter", label: "Starter" },
        { key: "pro", label: "Pro" },
        { key: "enterprise", label: "Enterprise" },
      ]}
    />
  )
}
