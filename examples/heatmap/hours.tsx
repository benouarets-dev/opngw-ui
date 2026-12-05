"use client"

import { HourHeatmap } from "@/components/opngw/heatmap"

import { compact, weekHours } from "../dashboards"

/** Requests by weekday and hour of the day. */
export default function HeatmapHours() {
  return (
    <HourHeatmap
      className="w-full max-w-2xl"
      label="Requests"
      values={weekHours}
      formatValue={(v) => compact.format(v)}
    />
  )
}
