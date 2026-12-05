"use client"

import { SlopeChart } from "@/components/opngw/slope-chart"

/** Series colours with a legend: rank of three products, 2025 vs. 2026. */
export default function SlopeChartSeries() {
  return (
    <SlopeChart
      className="w-full max-w-xl"
      title="Revenue by product"
      description="USD millions"
      fromLabel="2025"
      toLabel="2026"
      color="series"
      height={200}
      formatValue={(v) => `€${v}M`}
      items={[
        { key: "a", label: "Compute", before: 4.2, after: 5.8 },
        { key: "b", label: "Storage", before: 3.1, after: 2.9 },
        { key: "c", label: "Network", before: 1.4, after: 2.2 },
      ]}
    />
  )
}
