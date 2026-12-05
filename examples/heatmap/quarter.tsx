"use client"

import { CalendarHeatmap } from "@/components/opngw/heatmap"

import { commitDays } from "../dashboards-pro"

/** One quarter with large cells, German month and weekday names. */
export default function HeatmapQuarter() {
  return (
    <CalendarHeatmap
      label="Commits"
      days={commitDays.slice(273)}
      cellSize="lg"
      locale="de"
      labels={{ less: "Weniger", more: "Mehr" }}
    />
  )
}
