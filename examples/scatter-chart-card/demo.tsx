"use client"

import { ScatterChartCard } from "@/components/opngw/scatter-chart-card"

import { scatter } from "../dashboards"

/** Response size against duration for the routes of two applications. */
export default function ScatterChartCardDemo() {
  return (
    <ScatterChartCard
      className="w-full max-w-2xl"
      title="Size and duration"
      description="One dot per route"
      xLabel="Response size (kB)"
      yLabel="Duration (ms)"
      series={scatter}
    />
  )
}
