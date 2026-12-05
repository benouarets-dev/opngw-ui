"use client"

import { WaterfallChart } from "@/components/opngw/waterfall-chart"

/** A P&L bridge with a gross-profit subtotal, totals in neutral ink. */
export default function WaterfallChartPnl() {
  return (
    <WaterfallChart
      className="w-full max-w-3xl"
      title="Revenue to operating profit"
      description="Q4, USD thousands"
      formatValue={(v) =>
        `${v < 0 ? "−" : ""}$${Math.abs(v).toLocaleString("en")}k`
      }
      steps={[
        { key: "rev", label: "Revenue", value: 2_400, kind: "total" },
        { key: "cogs", label: "COGS", value: -620 },
        { key: "gp", label: "Gross profit", value: 0, kind: "total" },
        { key: "rnd", label: "R&D", value: -540 },
        { key: "snm", label: "Sales", value: -480 },
        { key: "gna", label: "G&A", value: -210 },
        { key: "op", label: "Operating", value: 0, kind: "total" },
      ]}
    />
  )
}
