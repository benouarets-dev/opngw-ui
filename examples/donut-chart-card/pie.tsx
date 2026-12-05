"use client"

import { DonutChartCard } from "@/components/opngw/donut-chart-card"

import { statusClasses } from "../dashboards"

/** The pie variant, without the centre total. */
export default function DonutChartCardPie() {
  return (
    <DonutChartCard
      className="w-full max-w-md"
      title="Status codes"
      variant="pie"
      data={statusClasses}
    />
  )
}
