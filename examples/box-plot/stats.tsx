"use client"

import { BoxPlot } from "@/components/opngw/box-plot"

/** Precomputed statistics from the server, outliers hidden. */
export default function BoxPlotStats() {
  return (
    <BoxPlot
      className="w-full max-w-xl"
      title="Order value by channel"
      showOutliers={false}
      formatValue={(v) => `€${Math.round(v)}`}
      groups={[
        {
          key: "web",
          label: "Web",
          stats: { min: 12, q1: 38, median: 64, q3: 98, max: 180 },
        },
        {
          key: "app",
          label: "App",
          stats: { min: 9, q1: 31, median: 52, q3: 80, max: 150 },
        },
        {
          key: "pos",
          label: "Store",
          stats: { min: 20, q1: 55, median: 85, q3: 130, max: 240 },
        },
      ]}
    />
  )
}
