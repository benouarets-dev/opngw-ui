"use client"

import {
  ChartSpecPreview,
  DEFAULT_CHART_SPEC_OPTIONS,
} from "@/components/opngw/chart-builder"

import { builderDatasets } from "../dashboards-pro"

/**
 * A stored spec rendered without the builder. Revenue (USD) and orders have different units, so
 * they become small multiples instead of a second axis.
 */
export default function ChartBuilderPreview() {
  return (
    <ChartSpecPreview
      className="w-full max-w-3xl"
      datasets={builderDatasets}
      spec={{
        title: "Revenue and orders by quarter",
        dataset: "sales",
        type: "column",
        dimension: "quarter",
        measures: [
          { field: "revenue", aggregate: "sum" },
          { field: "orders", aggregate: "sum" },
        ],
        colors: { "Sum of Orders": 3 },
        options: { ...DEFAULT_CHART_SPEC_OPTIONS, values: true },
      }}
    />
  )
}
