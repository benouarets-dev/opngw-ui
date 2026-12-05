"use client"

import { CalendarHeatmap } from "@/components/opngw/heatmap"

import { commitDays } from "../dashboards-pro"

/** A compact year for a widget: small cells, no weekday labels, no legend. */
export default function HeatmapCompact() {
  return (
    <CalendarHeatmap
      label="Commits"
      days={commitDays}
      cellSize="sm"
      showWeekdays={false}
      showLegend={false}
      color="var(--chart-2)"
    />
  )
}
