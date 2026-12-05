"use client"

import { BarChartCard } from "@/components/opngw/bar-chart-card"

import { buckets } from "../dashboards"

/** Vertical columns: storage per bucket. */
export default function BarChartCardColumns() {
  return (
    <BarChartCard
      className="w-full max-w-lg"
      title="Storage by bucket"
      valueLabel="Size"
      orientation="vertical"
      data={buckets}
      formatValue={(v) => `${v} GB`}
    />
  )
}
