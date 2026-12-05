"use client"

import { AreaChartCard } from "@/components/opngw/area-chart-card"

import { SOURCE_SERIES, trafficBySource } from "../dashboards-pro"

/** A streamgraph around a centre line, smooth curves, no value axis. */
export default function AreaChartCardStream() {
  return (
    <AreaChartCard
      className="w-full max-w-3xl"
      title="Visitors by source"
      description="Streamgraph"
      mode="stream"
      curve="basis"
      data={trafficBySource}
      categoryKey="week"
      series={SOURCE_SERIES}
    />
  )
}
