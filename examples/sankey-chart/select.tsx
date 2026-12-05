"use client"

import * as React from "react"

import { SankeyChart } from "@/components/opngw/sankey-chart"

/** A budget flow with clickable nodes (cross-filter): the selection stays lit. */
export default function SankeyChartSelect() {
  const [selected, setSelected] = React.useState<string | null>(null)
  return (
    <SankeyChart
      className="w-full max-w-4xl"
      title="Budget allocation"
      colorBy="target"
      description={
        selected ? `Filtered by ${selected}` : "Click a node to filter"
      }
      formatValue={(v) => `$${v}k`}
      selected={selected}
      onSelect={(k) => setSelected((s) => (s === k ? null : k))}
      nodes={[
        { key: "budget", label: "Budget", column: 0 },
        { key: "eng", label: "Engineering", column: 1 },
        { key: "sales", label: "Sales", column: 1 },
        { key: "ops", label: "Operations", column: 1 },
        { key: "people", label: "People", column: 2 },
        { key: "cloud", label: "Cloud", column: 2 },
        { key: "tools", label: "Tools", column: 2 },
      ]}
      links={[
        { source: "budget", target: "eng", value: 900 },
        { source: "budget", target: "sales", value: 500 },
        { source: "budget", target: "ops", value: 300 },
        { source: "eng", target: "people", value: 600 },
        { source: "eng", target: "cloud", value: 220 },
        { source: "eng", target: "tools", value: 80 },
        { source: "sales", target: "people", value: 420 },
        { source: "sales", target: "tools", value: 80 },
        { source: "ops", target: "people", value: 180 },
        { source: "ops", target: "cloud", value: 120 },
      ]}
    />
  )
}
