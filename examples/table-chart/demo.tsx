"use client"

import { TableChart } from "@/components/opngw/table-chart"

import { compact, pct, productTable, usd } from "../dashboards-pro"

/**
 * Products with inline revenue bars, a signed change, a 14-day sparkline, heat-shaded return
 * rates and stock warnings (icon + colour).
 */
export default function TableChartDemo() {
  return (
    <TableChart
      className="w-full max-w-5xl"
      caption="Products, last 14 days"
      rows={productTable}
      defaultSort={{ key: "revenue", direction: "desc" }}
      columns={[
        { key: "product", label: "Product" },
        { key: "category", label: "Category" },
        {
          key: "revenue",
          label: "Revenue",
          kind: "bar",
          format: (v) => usd.format(v),
        },
        {
          key: "change",
          label: "vs. last period",
          kind: "delta",
          format: (v) => pct.format(v),
        },
        { key: "series", label: "Units per day", kind: "sparkline" },
        {
          key: "returnRate",
          label: "Returns",
          kind: "heat",
          color: "var(--chart-2)",
          format: (v) => pct.format(v),
        },
        {
          key: "stock",
          label: "Stock",
          kind: "number",
          format: (v) => compact.format(v),
          tone: (v) =>
            typeof v === "number"
              ? v < 20
                ? "critical"
                : v < 60
                  ? "warning"
                  : undefined
              : undefined,
        },
      ]}
    />
  )
}
