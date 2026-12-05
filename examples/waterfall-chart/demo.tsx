"use client"

import { WaterfallChart } from "@/components/opngw/waterfall-chart"

import { mrrMovements, usdCompact } from "../dashboards-pro"

/** MRR bridge: from last month's MRR through new, expansion, contraction and churn to this month's. */
export default function WaterfallChartDemo() {
  return (
    <WaterfallChart
      className="w-full max-w-3xl"
      title="MRR movements"
      description="December 2026"
      steps={mrrMovements}
      formatValue={(v) => usdCompact.format(v)}
    />
  )
}
