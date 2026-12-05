"use client"

import {
  ChartSpecPreview,
  DEFAULT_CHART_SPEC_OPTIONS,
} from "@/components/opngw/chart-builder"

import { builderDatasets } from "../dashboards-pro"

/** Requests and errors per day as lines on one axis (same unit), with a legend. */
export default function ChartBuilderLine() {
  return (
    <ChartSpecPreview
      className="w-full max-w-3xl"
      datasets={builderDatasets}
      spec={{
        title: "Traffic",
        dataset: "traffic",
        type: "line",
        dimension: "date",
        measures: [
          { field: "requests", aggregate: "sum" },
          { field: "errors", aggregate: "sum" },
        ],
        colors: {},
        options: { ...DEFAULT_CHART_SPEC_OPTIONS, curve: "linear" },
      }}
    />
  )
}
