"use client"

import * as React from "react"

import { AnnotatedTimeChart } from "@/components/opngw/chart-annotations"
import { BoxPlot } from "@/components/opngw/box-plot"
import { BulletChart } from "@/components/opngw/bullet-chart"
import { CalendarHeatmap } from "@/components/opngw/heatmap"
import { PageHeader } from "@/components/opngw/page-header"
import { RefreshPicker } from "@/components/opngw/refresh-picker"
import { SmallMultiples } from "@/components/opngw/small-multiples"
import { SparklineTable } from "@/components/opngw/sparkline-table"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import {
  commitDays,
  compact,
  dailyTraffic,
  latencySamples,
  pct,
  services,
  trafficAnnotations,
} from "@/examples/dashboards-pro"

import { BASE, MockConsole } from "./mock"

const days = Array.from({ length: 30 }, (_, i) => `Nov ${i + 1}`)

/** Infrastructure: SLO bullets, requests with releases and incidents annotated, latency spread per region, per-service small multiples (click a service to focus), a service table with sparklines and the deploy calendar of the year. */
export default function DashboardInfraBlock() {
  const [range, setRange] = React.useState("30d")
  const [refresh, setRefresh] = React.useState(60)
  const [focus, setFocus] = React.useState<string | null>(null)
  type Service = (typeof services)[number]
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Infrastructure"
        description="Fleet health of acme-production."
      >
        <div className="flex flex-wrap items-center gap-2">
          <TimeRangePicker value={range} onValueChange={setRange} />
          <RefreshPicker value={refresh} onValueChange={setRefresh} />
        </div>
      </PageHeader>
      <div className="grid grid-cols-12 gap-4">
        <BulletChart
          className="col-span-12 lg:col-span-5"
          title="Service level objectives"
          description="This month"
          labels={{ ranges: ["Breach", "At risk", "Healthy"] }}
          formatValue={(v, item) =>
            item.key === "avail" ? `${v} %` : `${v} ms`
          }
          items={[
            {
              key: "avail",
              label: "Availability",
              value: 99.94,
              target: 99.9,
              ranges: [99.5, 99.9, 100],
              min: 99,
            },
            {
              key: "api",
              label: "API p95",
              value: 182,
              target: 200,
              ranges: [150, 200, 300],
              lowerIsBetter: true,
            },
            {
              key: "web",
              label: "Web TTFB",
              value: 240,
              target: 250,
              ranges: [200, 250, 400],
              lowerIsBetter: true,
            },
            {
              key: "db",
              label: "DB p95",
              value: 61,
              target: 50,
              ranges: [40, 50, 80],
              lowerIsBetter: true,
            },
          ]}
        />
        <div className="col-span-12 lg:col-span-7">
          <AnnotatedTimeChart
            title="Requests"
            description="Daily, releases and incidents marked"
            data={dailyTraffic}
            xKey="date"
            series={[{ key: "requests", label: "Requests" }]}
            annotations={trafficAnnotations}
          />
        </div>
        <BoxPlot
          className="col-span-12 lg:col-span-6"
          title="Latency by region"
          description="ms, last hour"
          showMean
          groups={latencySamples}
          formatValue={(v) => `${Math.round(v)} ms`}
        />
        <SmallMultiples
          className="col-span-12 lg:col-span-6"
          title="Load per service"
          description="Requests/day, shared scale"
          columns={2}
          x={days}
          highlight={focus ? [focus] : undefined}
          panels={services.map((s) => ({
            key: s.key,
            label: s.label,
            values: s.series,
          }))}
        />
        <SparklineTable<Service>
          className="col-span-12"
          title="Services"
          description="Click a row to highlight it in the panels"
          rows={services}
          rowKey={(s) => s.key}
          onRowClick={(s) => setFocus((f) => (f === s.key ? null : s.key))}
          defaultSort={{ key: "errors", direction: "desc" }}
          columns={[
            {
              kind: "text",
              key: "name",
              label: "Service",
              value: (s) => (
                <span
                  className={
                    focus === s.key ? "font-mono font-semibold" : "font-mono"
                  }
                >
                  {s.label}
                </span>
              ),
            },
            {
              kind: "number",
              key: "requests",
              label: "Requests",
              value: (s) => s.requests,
              format: (v) => compact.format(v),
              bar: true,
            },
            {
              kind: "sparkline",
              key: "trend",
              label: "30 days",
              values: (s) => s.series,
              variant: "area",
            },
            {
              kind: "number",
              key: "errors",
              label: "Errors",
              value: (s) => s.errorRate,
              format: (v) => pct.format(v),
            },
            {
              kind: "number",
              key: "p95",
              label: "p95 ms",
              value: (s) => s.p95,
            },
            {
              kind: "delta",
              key: "change",
              label: "Load change",
              value: (s) => s.series[29] / s.series[0] - 1,
              invert: true,
            },
          ]}
        />
        <WidgetFrame
          className="col-span-12"
          title="Deployments"
          description="Per day, 2026"
        >
          <CalendarHeatmap
            label="Deployments"
            days={commitDays}
            thresholds={[2, 5, 10]}
          />
        </WidgetFrame>
      </div>
    </MockConsole>
  )
}
