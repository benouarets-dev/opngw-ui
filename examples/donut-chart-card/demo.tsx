"use client"

import { DonutChartCard } from "@/components/opngw/donut-chart-card"

import { compact, devices } from "../dashboards"

/** Traffic by device class with the total in the centre. */
export default function DonutChartCardDemo() {
  return (
    <DonutChartCard
      className="w-full max-w-md"
      title="Devices"
      description="Last 24 hours"
      data={devices}
      formatValue={(v) => compact.format(v)}
    />
  )
}
