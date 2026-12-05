"use client"

import { PivotTable } from "@/components/opngw/pivot-table"

import { pct, salesRows, usd } from "../dashboards-pro"

/** Several values per row without a column dimension: sum of revenue, average margin, count. */
export default function PivotTableMultipleValues() {
  return (
    <PivotTable
      className="w-full max-w-3xl"
      data={salesRows}
      fields={[
        { key: "category", label: "Category" },
        { key: "region", label: "Region" },
        { key: "revenue", label: "Revenue", format: (v) => usd.format(v) },
        { key: "margin", label: "Margin", format: (v) => pct.format(v) },
      ]}
      defaultConfig={{
        rows: ["category", "region"],
        values: [
          { field: "revenue", aggregate: "sum" },
          { field: "margin", aggregate: "avg" },
          { field: "revenue", aggregate: "count" },
        ],
      }}
      defaultExpandedDepth={1}
    />
  )
}
