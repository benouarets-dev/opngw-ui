"use client"

import { DotPlot } from "@/components/opngw/dot-plot"

import { repResponse } from "../dashboards-pro"

/** Lollipops: stems from zero, sorted. */
export default function DotPlotLollipop() {
  return (
    <DotPlot
      className="w-full max-w-xl"
      title="First response time"
      variant="lollipop"
      rows={[...repResponse].sort((a, b) => a.value - b.value)}
      formatValue={(v) => `${v} h`}
    />
  )
}
