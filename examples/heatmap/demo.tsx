"use client"

import { CalendarHeatmap } from "@/components/opngw/heatmap"

import { deploymentDays } from "../dashboards"

/** A year of deployments per day; hover a day for its count. */
export default function HeatmapDemo() {
  return (
    <CalendarHeatmap
      className="w-full max-w-3xl"
      label="Deployments"
      days={deploymentDays}
    />
  )
}
