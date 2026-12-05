"use client"

import * as React from "react"

import { TableChart } from "@/components/opngw/table-chart"

import { productTable, usd } from "../dashboards-pro"

/** Click rows to select them (e.g. to filter other widgets); unselected rows fade. */
export default function TableChartSelectable() {
  const [selected, setSelected] = React.useState<string[]>(["p2"])
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <TableChart
        caption="Products"
        dense
        rows={productTable}
        selected={selected}
        dimmed={(row) =>
          selected.length > 0 && !selected.includes(String(row.id))
        }
        onRowClick={(row) =>
          setSelected((s) =>
            s.includes(String(row.id))
              ? s.filter((x) => x !== row.id)
              : [...s, String(row.id)]
          )
        }
        columns={[
          { key: "product", label: "Product" },
          {
            key: "units",
            label: "Units",
            kind: "bar",
            color: "var(--chart-3)",
          },
          {
            key: "revenue",
            label: "Revenue",
            kind: "number",
            format: (v) => usd.format(v),
          },
        ]}
      />
      <p className="text-xs text-muted-foreground">
        Selected: {selected.join(", ") || "none"}
      </p>
    </div>
  )
}
