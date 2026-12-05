"use client"

import { SlopeChart } from "@/components/opngw/slope-chart"

import { channelConversion, pct } from "../dashboards-pro"

/** Highlight mode: one channel in colour, the rest as grey context. */
export default function SlopeChartHighlight() {
  return (
    <SlopeChart
      className="w-full max-w-2xl"
      title="Email outperforms"
      fromLabel="Q3"
      toLabel="Q4"
      color="highlight"
      highlighted={["email"]}
      items={channelConversion}
      formatValue={(v) => pct.format(v)}
    />
  )
}
