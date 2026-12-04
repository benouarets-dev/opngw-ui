"use client"

import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

/** No rows: the chart area shows `emptyLabel`. */
export default function TimeSeriesCardEmpty() {
  return (
    <TimeSeriesCard
      className="w-full"
      title="Queue depth"
      description="Last 24 hours"
      data={[]}
      series={[{ key: "depth", label: "Messages" }]}
      emptyLabel="Nothing was queued in this period."
      chartClassName="h-40"
    />
  )
}
