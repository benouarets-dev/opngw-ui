"use client"

import { KpiForecast } from "@/components/opngw/kpi-forecast"

import { usdCompact, weeklyRevenue } from "../dashboards-pro"

/** Weekly revenue against target with a dashed forecast and its range. */
export default function KpiForecastDemo() {
  return (
    <KpiForecast
      className="w-full max-w-2xl"
      title="Weekly revenue"
      description="Q4 2026"
      data={weeklyRevenue}
      target={180_000}
      formatValue={(v) => usdCompact.format(v)}
    />
  )
}
