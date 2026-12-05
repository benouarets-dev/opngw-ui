"use client"

import * as React from "react"

import { BarChartCard } from "@/components/opngw/bar-chart-card"
import { DashboardGrid } from "@/components/opngw/dashboard-grid"
import { DistributionBar } from "@/components/opngw/distribution-bar"
import { DonutChartCard } from "@/components/opngw/donut-chart-card"
import { FunnelChart } from "@/components/opngw/funnel-chart"
import { Gauge } from "@/components/opngw/gauge"
import { CalendarHeatmap, HourHeatmap } from "@/components/opngw/heatmap"
import { LatencyChart } from "@/components/opngw/latency-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { RefreshPicker } from "@/components/opngw/refresh-picker"
import { ScatterChartCard } from "@/components/opngw/scatter-chart-card"
import { StatCard } from "@/components/opngw/stat-card"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { TreemapCard } from "@/components/opngw/treemap-card"
import { UptimeBars } from "@/components/opngw/uptime-bars"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import {
  buckets,
  compact,
  deploymentDays,
  devices,
  funnel,
  hourLabel,
  hourly,
  KPIS,
  number,
  scatter,
  statusClasses,
  topRoutes,
  uptimeDays,
  weekHours,
} from "@/examples/dashboards"

import { BASE, MockConsole, MockLink } from "./mock"

const thresholds = [
  { value: 70, tone: "warning" as const, label: "High" },
  { value: 90, tone: "danger" as const, label: "Critical" },
]

/** A KPI dashboard of a tenant: stat tiles, latency percentiles, traffic split, top routes, uptime, resource gauges, heatmaps, the checkout funnel, storage treemap and a scatter of routes, with time range and auto-refresh in the header. */
export default function DashboardOverviewBlock() {
  const [range, setRange] = React.useState("24h")
  const [refresh, setRefresh] = React.useState(30)
  const noop = React.useCallback(() => {}, [])
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Overview"
        description="Traffic, latency and health of acme-production."
      >
        <div className="flex flex-wrap items-center gap-2">
          <TimeRangePicker value={range} onValueChange={setRange} />
          <RefreshPicker
            value={refresh}
            onValueChange={setRefresh}
            onRefresh={noop}
          />
        </div>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Requests"
          value={compact.format(KPIS.requests)}
          trend={{ value: "12 %", direction: "up" }}
          hint="vs. previous 24 hours"
          points={hourly.map((h) => h.requests)}
          href={`${BASE}/logs`}
          linkAs={MockLink}
        />
        <StatCard
          label="Errors"
          value={number.format(KPIS.errors)}
          trend={{ value: "8 %", direction: "up", goodDirection: "down" }}
          hint="vs. previous 24 hours"
          points={hourly.map((h) => h.errors)}
        />
        <StatCard
          label="p95 latency"
          value={KPIS.p95}
          unit="ms"
          trend={{ value: "14 ms", direction: "down", goodDirection: "down" }}
          hint="vs. previous 24 hours"
          kind="line"
          points={hourly.map((h) => h.p95)}
        />
        <StatCard
          label="Visitors"
          value={compact.format(KPIS.visitors)}
          trend={{ value: "3 %", direction: "up" }}
          hint="vs. previous 24 hours"
          points={hourly.map((h) => h.visitors)}
        />
      </div>
      <DashboardGrid
        widgets={[
          {
            id: "latency",
            size: "l",
            title: "Latency",
            content: (
              <LatencyChart
                className="h-full"
                title="Latency"
                description="Percentiles per hour"
                slo={500}
                data={hourly.map((h) => ({
                  at: h.at,
                  p50: h.p50,
                  p95: h.p95,
                  p99: h.p99,
                }))}
                formatX={(at) => hourLabel(Number(at))}
              />
            ),
          },
          {
            id: "devices",
            size: "l",
            title: "Devices",
            content: (
              <DonutChartCard
                className="h-full"
                title="Devices"
                description="Requests by device class"
                data={devices}
                formatValue={(v) => compact.format(v)}
              />
            ),
          },
          {
            id: "routes",
            size: "m",
            title: "Top routes",
            content: (
              <BarChartCard
                className="h-full"
                title="Top routes"
                valueLabel="Requests"
                labelWidth={96}
                data={topRoutes}
                formatValue={(v) => compact.format(v)}
              />
            ),
          },
          {
            id: "resources",
            size: "m",
            title: "Resources",
            content: (
              <WidgetFrame title="Resources" description="Across all instances">
                <div className="flex flex-wrap justify-around gap-4">
                  <Gauge
                    label="CPU"
                    value={46}
                    unit="%"
                    size={112}
                    thresholds={thresholds}
                  />
                  <Gauge
                    label="Memory"
                    value={78}
                    unit="%"
                    size={112}
                    thresholds={thresholds}
                  />
                </div>
              </WidgetFrame>
            ),
          },
          {
            id: "status",
            size: "m",
            title: "Status codes",
            content: (
              <WidgetFrame
                title="Status codes"
                actions={[{ label: "Open in logs", href: "#" }]}
                linkAs={MockLink}
              >
                <DistributionBar
                  label="Status codes"
                  size="lg"
                  segments={statusClasses}
                  formatValue={(v) => compact.format(v)}
                />
              </WidgetFrame>
            ),
          },
          {
            id: "uptime",
            size: "xl",
            title: "Uptime",
            content: (
              <WidgetFrame title="Uptime" description="Last 90 days">
                <div className="flex flex-col gap-6">
                  <UptimeBars label="API" days={uptimeDays} />
                  <UptimeBars
                    label="Storefront"
                    days={uptimeDays.map((d) =>
                      d.status === "down"
                        ? {
                            ...d,
                            status: "degraded",
                            uptime: 0.998,
                            note: "Slow API",
                          }
                        : d
                    )}
                  />
                </div>
              </WidgetFrame>
            ),
          },
          {
            id: "deployments",
            size: "xl",
            title: "Deployments",
            content: (
              <WidgetFrame title="Deployments" description="Per day, last year">
                <CalendarHeatmap label="Deployments" days={deploymentDays} />
              </WidgetFrame>
            ),
          },
          {
            id: "hours",
            size: "xl",
            title: "Traffic by hour",
            content: (
              <WidgetFrame
                title="Traffic by hour"
                description="Requests per weekday and hour"
              >
                <HourHeatmap
                  label="Requests"
                  values={weekHours}
                  formatValue={(v) => compact.format(v)}
                />
              </WidgetFrame>
            ),
          },
          {
            id: "funnel",
            size: "m",
            title: "Checkout",
            content: (
              <WidgetFrame title="Checkout" description="Sessions, last 7 days">
                <FunnelChart
                  steps={funnel}
                  formatValue={(v) => compact.format(v)}
                />
              </WidgetFrame>
            ),
          },
          {
            id: "storage",
            size: "m",
            title: "Storage",
            content: (
              <TreemapCard
                className="h-full"
                title="Storage"
                description="GB per bucket"
                data={buckets}
                formatValue={(v) => `${v} GB`}
              />
            ),
          },
          {
            id: "scatter",
            size: "m",
            title: "Size and duration",
            content: (
              <ScatterChartCard
                className="h-full"
                title="Size and duration"
                xLabel="Size (kB)"
                yLabel="Duration (ms)"
                series={scatter}
              />
            ),
          },
        ]}
      />
    </MockConsole>
  )
}
