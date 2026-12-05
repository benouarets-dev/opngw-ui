"use client"

import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

/** No rows: the chart area shows `labels.empty`. */
export default function TimeSeriesCardEmpty() {
  return (
    <TimeSeriesCard
      className="w-full"
      title="Queue depth"
      description="Last 24 hours"
      data={[]}
      series={[{ key: "depth", label: "Messages" }]}
      labels={{ empty: "Nothing was queued in this period." }}
      chartClassName="h-40"
    />
  )
}
