"use client"

import { BulletChart } from "@/components/opngw/bullet-chart"

/** Compact rows without the value column; latency where lower is better, ranges read good → poor. */
export default function BulletChartCompact() {
  return (
    <BulletChart
      className="w-full max-w-md"
      title="Latency budgets"
      compact
      labels={{ ranges: ["Slow", "OK", "Fast"] }}
      formatValue={(v) => `${v} ms`}
      items={[
        {
          key: "api",
          label: "API p95",
          value: 180,
          target: 200,
          ranges: [150, 250, 400],
          lowerIsBetter: true,
        },
        {
          key: "web",
          label: "Web TTFB",
          value: 320,
          target: 250,
          ranges: [200, 300, 500],
          lowerIsBetter: true,
        },
        {
          key: "db",
          label: "DB p95",
          value: 42,
          target: 50,
          ranges: [40, 80, 120],
          lowerIsBetter: true,
        },
      ]}
    />
  )
}
