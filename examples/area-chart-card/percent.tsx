"use client"

import { AreaChartCard } from "@/components/opngw/area-chart-card"

import { SOURCE_SERIES, trafficBySource } from "../dashboards-pro"

/** 100% stacked: how the mix of sources shifts. */
export default function AreaChartCardPercent() {
  return (
    <AreaChartCard
      className="w-full max-w-3xl"
      title="Source mix"
      mode="percent"
      data={trafficBySource}
      categoryKey="week"
      series={SOURCE_SERIES}
    />
  )
}
