"use client"

import { DotPlot } from "@/components/opngw/dot-plot"

import { repResponse } from "../dashboards-pro"

/** Lead response time per rep as dots on a shared scale. */
export default function DotPlotDemo() {
  return (
    <DotPlot
      className="w-full max-w-xl"
      title="First response time"
      description="Hours, median this month"
      rows={repResponse}
      formatValue={(v) => `${v} h`}
    />
  )
}
