"use client"

import { AreaChartCard } from "@/components/opngw/area-chart-card"

import { trafficBySource } from "../dashboards-pro"

/** Two overlapping translucent areas, each from zero. */
export default function AreaChartCardOverlap() {
  return (
    <AreaChartCard
      className="w-full max-w-3xl"
      title="Organic vs. paid"
      mode="overlap"
      data={trafficBySource}
      categoryKey="week"
      series={[
        { key: "organic", label: "Organic" },
        { key: "paid", label: "Paid" },
      ]}
    />
  )
}
