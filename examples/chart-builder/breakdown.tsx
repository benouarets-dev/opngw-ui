"use client"

import {
  ChartBuilder,
  DEFAULT_CHART_SPEC_OPTIONS,
} from "@/components/opngw/chart-builder"

import { builderDatasets } from "../dashboards-pro"

/**
 * Starts from a stacked spec: revenue by region, broken down by category, sorted descending,
 * with value labels; only column, bar and area are offered.
 */
export default function ChartBuilderBreakdown() {
  return (
    <ChartBuilder
      className="w-full max-w-5xl"
      datasets={builderDatasets}
      types={["column", "bar", "area"]}
      defaultValue={{
        title: "Revenue by region and category",
        dataset: "sales",
        type: "bar",
        dimension: "country",
        breakdown: "category",
        measures: [{ field: "revenue", aggregate: "sum" }],
        colors: {},
        options: {
          ...DEFAULT_CHART_SPEC_OPTIONS,
          stacked: true,
          sort: "desc",
        },
      }}
    />
  )
}
