"use client"

import { SlopeChart } from "@/components/opngw/slope-chart"

import { channelConversion, pct } from "../dashboards-pro"

/** Conversion by channel, last vs. this quarter; rising lines in one hue, falling in the other. */
export default function SlopeChartDemo() {
  return (
    <SlopeChart
      className="w-full max-w-2xl"
      title="Conversion by channel"
      fromLabel="Q3"
      toLabel="Q4"
      items={channelConversion}
      formatValue={(v) => pct.format(v)}
    />
  )
}
