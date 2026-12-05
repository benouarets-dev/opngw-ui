"use client"

import * as React from "react"

import {
  ChartTypeChooser,
  type WidgetChartKind,
} from "@/components/opngw/dashboard-templates"

/** The chart-type chooser on its own (arrow keys move the choice). */
export default function DashboardTemplatesChooser() {
  const [chart, setChart] = React.useState<WidgetChartKind>("area")
  return (
    <ChartTypeChooser
      className="w-full max-w-xl"
      options={[
        "stat",
        "line",
        "area",
        "column",
        "bar",
        "donut",
        "table",
        "heatmap",
        "funnel",
        "gauge",
      ]}
      value={chart}
      onChange={setChart}
    />
  )
}
