"use client"

import { BoxPlot } from "@/components/opngw/box-plot"

import { latencySamples } from "../dashboards-pro"

/** Vertical boxes in palette colours with the mean as a diamond. */
export default function BoxPlotVertical() {
  return (
    <BoxPlot
      className="w-full max-w-2xl"
      title="Response time by region"
      orientation="vertical"
      colorBy="series"
      showMean
      groups={latencySamples}
      formatValue={(v) => `${Math.round(v)}`}
    />
  )
}
