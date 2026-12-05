"use client"

import { WaterfallChart } from "@/components/opngw/waterfall-chart"

/** Budget to actual without value labels, compact, with German number formatting. */
export default function WaterfallChartBudget() {
  const eur = new Intl.NumberFormat("de", {
    style: "currency",
    currency: "EUR",
    notation: "compact",
  })
  return (
    <WaterfallChart
      className="w-full max-w-2xl"
      title="Budget variance"
      description="Infrastructure, 2026"
      locale="de"
      height={220}
      showValues={false}
      formatValue={(v) => eur.format(v)}
      steps={[
        { key: "budget", label: "Budget", value: 60_000, kind: "total" },
        { key: "compute", label: "Compute", value: 12_400 },
        { key: "storage", label: "Storage", value: -6_100 },
        { key: "egress", label: "Egress", value: 4_800 },
        { key: "licenses", label: "Licenses", value: -9_300 },
        { key: "actual", label: "Actual", value: 0, kind: "total" },
      ]}
    />
  )
}
