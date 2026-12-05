"use client"

import { KpiForecast } from "@/components/opngw/kpi-forecast"

const data = Array.from({ length: 30 }, (_, d) => {
  const actual = d < 20 ? 1_200 + d * 95 : null
  const forecast = d >= 19 ? 1_200 + d * 98 : null
  return {
    label: `Dec ${d + 1}`,
    actual,
    forecast,
    low: forecast === null ? null : forecast - (d - 18) * 30,
    high: forecast === null ? null : forecast + (d - 18) * 30,
  }
})

/** Cloud cost where lower is better: the forecast overshoots the budget, so it is at risk. */
export default function KpiForecastCost() {
  return (
    <KpiForecast
      className="w-full max-w-2xl"
      title="Cloud spend, month to date"
      data={data}
      target={3_800}
      lowerIsBetter
      formatValue={(v) => `$${(v / 1000).toFixed(1)}k`}
      labels={{ target: "Budget", ofTarget: "{value} of {target} budget" }}
    />
  )
}
