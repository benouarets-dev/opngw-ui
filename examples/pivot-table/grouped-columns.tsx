"use client"

import { PivotTable } from "@/components/opngw/pivot-table"

import { salesRows } from "../dashboards-pro"

/**
 * Two values under each column (orders summed and the largest order count), no heat colouring,
 * German number formatting.
 */
export default function PivotTableGroupedColumns() {
  return (
    <PivotTable
      className="w-full max-w-4xl"
      data={salesRows}
      locale="de"
      defaultHeat={false}
      fields={[
        { key: "region", label: "Region" },
        { key: "category", label: "Category" },
        { key: "orders", label: "Orders" },
      ]}
      defaultConfig={{
        rows: ["region"],
        column: "category",
        values: [
          { field: "orders", aggregate: "sum" },
          { field: "orders", aggregate: "max" },
        ],
      }}
    />
  )
}
