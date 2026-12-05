"use client"

import { AnnotatedTimeChart } from "@/components/opngw/chart-annotations"

import { compact, dailyTraffic, trafficAnnotations } from "../dashboards-pro"

/** Daily requests with release markers and incident and campaign ranges, numbered in the list. */
export default function ChartAnnotationsDemo() {
  return (
    <AnnotatedTimeChart
      className="w-full max-w-4xl"
      title="Requests"
      description="Per day, October and November"
      data={dailyTraffic}
      xKey="date"
      series={[{ key: "requests", label: "Requests" }]}
      annotations={trafficAnnotations}
      formatValue={(v) => compact.format(v)}
    />
  )
}
