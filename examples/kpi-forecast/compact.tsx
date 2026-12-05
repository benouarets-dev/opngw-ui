"use client"

import { KpiForecast } from "@/components/opngw/kpi-forecast"

import { usdCompact, weeklyRevenue } from "../dashboards-pro"

/** Compact: a progress bar with the forecast marker and range, for a KPI row. */
export default function KpiForecastCompact() {
  return (
    <KpiForecast
      className="w-full max-w-sm"
      title="Weekly revenue"
      variant="compact"
      data={weeklyRevenue}
      target={180_000}
      formatValue={(v) => usdCompact.format(v)}
    />
  )
}
