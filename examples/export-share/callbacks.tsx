"use client"

import * as React from "react"

import {
  type ExportResult,
  ExportShareMenu,
} from "@/components/opngw/export-share"
import {
  ChartSpecPreview,
  DEFAULT_CHART_SPEC_OPTIONS,
} from "@/components/opngw/chart-builder"

import { builderDatasets, dailyTraffic } from "../dashboards-pro"

/**
 * Exports handed to a callback instead of downloaded (`onExport` returns `false`), e.g. to upload
 * them; the icon variant sits in a header.
 */
export default function ExportShareCallbacks() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [last, setLast] = React.useState<ExportResult | null>(null)
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3 rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Errors per day</span>
        <ExportShareMenu
          variant="icon"
          target={ref}
          fileName="errors-per-day"
          csv={{
            columns: [
              { key: "date", label: "Date" },
              { key: "errors", label: "Errors" },
            ],
            rows: dailyTraffic,
          }}
          onExport={(result) => {
            setLast(result)
            return false
          }}
        />
      </div>
      <div ref={ref}>
        <ChartSpecPreview
          bare
          datasets={builderDatasets}
          height={200}
          spec={{
            title: "",
            dataset: "traffic",
            type: "area",
            dimension: "date",
            measures: [{ field: "errors", aggregate: "sum" }],
            colors: {},
            options: { ...DEFAULT_CHART_SPEC_OPTIONS, legend: false },
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {last
          ? `${last.fileName}: ${last.content.length.toLocaleString("en")} characters handed to onExport`
          : "Pick a format from the menu."}
      </p>
    </div>
  )
}
