"use client"

import { Histogram } from "@/components/opngw/histogram"

import { latencySamples } from "../dashboards-pro"

const values = latencySamples.flatMap((g) => g.values)

/** Fixed 25 ms bins as shares; bins over the 200 ms SLO in the second hue. */
export default function HistogramHighlight() {
  return (
    <Histogram
      className="w-full max-w-2xl"
      title="Response times"
      width={25}
      y="share"
      showMean={false}
      highlight={{ from: 200, to: Infinity }}
      highlightLabel="Over SLO (200 ms)"
      values={values}
      formatValue={(v) => `${v}`}
    />
  )
}
