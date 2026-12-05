"use client"

import * as React from "react"

import {
  AnnotatedTimeChart,
  type ChartAnnotation,
} from "@/components/opngw/chart-annotations"

import { compact, dailyTraffic, trafficAnnotations } from "../dashboards-pro"

/**
 * Editable: "Add note", then click a day (or the start and end of a range) and type a title;
 * notes can be removed. Two series on one axis (same unit), with a legend.
 */
export default function ChartAnnotationsEditable() {
  const [annotations, setAnnotations] = React.useState<ChartAnnotation[]>(
    trafficAnnotations.slice(0, 2)
  )
  return (
    <AnnotatedTimeChart
      className="w-full max-w-4xl"
      title="Requests and errors"
      data={dailyTraffic}
      xKey="date"
      series={[
        { key: "requests", label: "Requests" },
        { key: "errors", label: "Errors" },
      ]}
      annotations={annotations}
      onAnnotationsChange={setAnnotations}
      formatValue={(v) => compact.format(v)}
    />
  )
}
