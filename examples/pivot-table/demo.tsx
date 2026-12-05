"use client"

import { downloadText } from "@/components/opngw/chart-kit"
import { PivotTable } from "@/components/opngw/pivot-table"

import { salesRows, usd } from "../dashboards-pro"

const fields = [
  { key: "region", label: "Region" },
  { key: "country", label: "Country" },
  { key: "category", label: "Category" },
  { key: "quarter", label: "Quarter" },
  { key: "revenue", label: "Revenue", format: (v: number) => usd.format(v) },
  { key: "orders", label: "Orders" },
]

/**
 * Revenue by region and country (expandable groups) across quarters, with field pickers, heat
 * colouring, totals and CSV export.
 */
export default function PivotTableDemo() {
  return (
    <PivotTable
      className="w-full max-w-4xl"
      data={salesRows}
      fields={fields}
      configurable
      defaultConfig={{
        rows: ["region", "country"],
        column: "quarter",
        values: [{ field: "revenue", aggregate: "sum" }],
      }}
      onExportCsv={(csv) => downloadText("revenue-pivot.csv", csv, "text/csv")}
    />
  )
}
