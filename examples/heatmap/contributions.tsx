"use client"

import * as React from "react"

import { CalendarHeatmap } from "@/components/opngw/heatmap"

import { commitDays } from "../dashboards-pro"

/** A contributions year with fixed thresholds and clickable days (the selection could filter a list). */
export default function HeatmapContributions() {
  const [day, setDay] = React.useState<string | null>(null)
  const picked = commitDays.find((d) => d.date === day)
  return (
    <div className="flex w-full max-w-4xl flex-col gap-2">
      <CalendarHeatmap
        label="Commits"
        days={commitDays}
        weekStart={0}
        thresholds={[2, 5, 10]}
        color="var(--chart-3)"
        selected={day}
        onSelect={(d) => setDay((s) => (s === d ? null : d))}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {picked ? `${picked.date}: ${picked.value} commits` : "Click a day"}
      </p>
    </div>
  )
}
