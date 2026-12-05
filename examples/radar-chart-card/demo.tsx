"use client"

import { RadarChartCard } from "@/components/opngw/radar-chart-card"

import { planScores } from "../dashboards-pro"

/** Three plans compared on six dimensions, filled polygons. */
export default function RadarChartCardDemo() {
  return (
    <RadarChartCard
      className="w-full max-w-lg"
      title="Plan comparison"
      description="Scores 0–100"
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
