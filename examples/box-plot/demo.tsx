"use client"

import { BoxPlot } from "@/components/opngw/box-plot"

import { latencySamples } from "../dashboards-pro"

/** Response time spread per region with outliers; hover a box for the five-number summary. */
export default function BoxPlotDemo() {
  return (
    <BoxPlot
      className="w-full max-w-2xl"
      title="Response time by region"
      description="ms, last hour"
      groups={latencySamples}
      formatValue={(v) => `${Math.round(v)} ms`}
    />
  )
}
