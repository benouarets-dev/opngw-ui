"use client"

import * as React from "react"

import {
  ExportShareMenu,
  type ReportSchedule,
} from "@/components/opngw/export-share"
import {
  ChartSpecPreview,
  DEFAULT_CHART_SPEC_OPTIONS,
} from "@/components/opngw/chart-builder"

import { builderDatasets, salesRows } from "../dashboards-pro"

/**
 * A chart card with the export and share menu: PNG and SVG serialised in the browser, CSV from
 * the data, a share link, an embed snippet and scheduled reports.
 */
export default function ExportShareDemo() {
  const ref = React.useRef<HTMLDivElement>(null)
  const [schedules, setSchedules] = React.useState<ReportSchedule[]>([
    {
      id: "weekly",
      name: "Weekly revenue",
      frequency: "weekly",
      day: 1,
      time: "08:00",
      timeZone: "Europe/Berlin",
      format: "pdf",
      recipients: ["finance@example.com", "ceo@example.com"],
      enabled: true,
    },
  ])
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <div className="flex justify-end">
        <ExportShareMenu
          target={ref}
          fileName="revenue-by-quarter"
          csv={{
            columns: [
              { key: "region", label: "Region" },
              { key: "country", label: "Country" },
              { key: "category", label: "Category" },
              { key: "quarter", label: "Quarter" },
              { key: "revenue", label: "Revenue" },
            ],
            rows: salesRows,
          }}
          buildShareUrl={({ access, filters }) =>
            `https://app.opngw.com/d/revenue?access=${access}${filters ? "&region=EMEA" : ""}`
          }
          buildEmbedUrl={({ theme, hideTitle }) =>
            `https://app.opngw.com/embed/revenue?theme=${theme}${hideTitle ? "&title=0" : ""}`
          }
          embedTitle="Revenue by quarter"
          schedules={schedules}
          onSchedulesChange={setSchedules}
        />
      </div>
      <div ref={ref} className="rounded-xl bg-card">
        <ChartSpecPreview
          datasets={builderDatasets}
          spec={{
            title: "Revenue by quarter",
            dataset: "sales",
            type: "column",
            dimension: "quarter",
            breakdown: "region",
            measures: [{ field: "revenue", aggregate: "sum" }],
            colors: {},
            options: { ...DEFAULT_CHART_SPEC_OPTIONS, stacked: true },
          }}
        />
      </div>
    </div>
  )
}
