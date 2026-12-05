"use client"

import { AreaChartCard } from "@/components/opngw/area-chart-card"

import { SOURCE_SERIES, trafficBySource } from "../dashboards-pro"

/** Weekly visitors by source, stacked: the parts of a growing whole. */
export default function AreaChartCardDemo() {
  return (
    <AreaChartCard
      className="w-full max-w-3xl"
      title="Visitors by source"
      description="Weekly, last 26 weeks"
      data={trafficBySource}
      categoryKey="week"
      series={SOURCE_SERIES}
    />
  )
}
