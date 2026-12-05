"use client"

import * as React from "react"

import {
  ChartBuilder,
  type ChartSpec,
  defaultChartSpec,
} from "@/components/opngw/chart-builder"

import { builderDatasets } from "../dashboards-pro"

/**
 * The full builder: pick the dataset, dimension, breakdown, measures, chart type, colours and
 * options; the preview updates live and every change emits the spec ("Show spec").
 */
export default function ChartBuilderDemo() {
  const [spec, setSpec] = React.useState<ChartSpec>(() => ({
    ...defaultChartSpec(builderDatasets[0]),
    title: "Revenue by quarter",
    dimension: "quarter",
  }))
  return (
    <ChartBuilder
      className="w-full max-w-5xl"
      datasets={builderDatasets}
      value={spec}
      onChange={setSpec}
    />
  )
}
