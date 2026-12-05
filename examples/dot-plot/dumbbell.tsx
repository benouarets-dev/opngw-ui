"use client"

import { DotPlot } from "@/components/opngw/dot-plot"

import { repResponse } from "../dashboards-pro"

/** Dumbbells: last month (grey) to this month, per rep. */
export default function DotPlotDumbbell() {
  return (
    <DotPlot
      className="w-full max-w-xl"
      title="Response time, change"
      variant="dumbbell"
      rows={repResponse}
      formatValue={(v) => `${v} h`}
      labels={{ before: "Last month", after: "This month" }}
    />
  )
}
