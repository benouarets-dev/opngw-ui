"use client"

import { RadarChartCard } from "@/components/opngw/radar-chart-card"

import { planScores } from "../dashboards-pro"

/** One profile, no legend (the title names it). */
export default function RadarChartCardSingle() {
  return (
    <RadarChartCard
      className="w-full max-w-sm"
      title="Pro plan profile"
      height={240}
      data={planScores}
      axisKey="axis"
      series={[{ key: "pro", label: "Pro" }]}
    />
  )
}
