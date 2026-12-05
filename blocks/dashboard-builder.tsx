"use client"

import { CheckIcon, PencilIcon, PlusIcon } from "lucide-react"
import * as React from "react"

import { BarChartCard } from "@/components/opngw/bar-chart-card"
import {
  DashboardGrid,
  type DashboardLayoutItem,
  type WidgetSize,
} from "@/components/opngw/dashboard-grid"
import { DistributionBar } from "@/components/opngw/distribution-bar"
import { DonutChartCard } from "@/components/opngw/donut-chart-card"
import { FunnelChart } from "@/components/opngw/funnel-chart"
import { Gauge } from "@/components/opngw/gauge"
import { HourHeatmap } from "@/components/opngw/heatmap"
import { LatencyChart } from "@/components/opngw/latency-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { RefreshPicker } from "@/components/opngw/refresh-picker"
import { StatCard } from "@/components/opngw/stat-card"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { UptimeBars } from "@/components/opngw/uptime-bars"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  compact,
  devices,
  funnel,
  hourLabel,
  hourly,
  KPIS,
  statusClasses,
  topRoutes,
  uptimeDays,
  weekHours,
} from "@/examples/dashboards"

import { BASE, MockConsole } from "./mock"

/** A widget type of the picker: its name, default size and how it renders. */
interface WidgetType {
  title: string
  description: string
  size: WidgetSize
  render: () => React.ReactNode
}

const CATALOG: Record<string, WidgetType> = {
  requests: {
    title: "Requests",
    description: "Total with trend and sparkline",
    size: "s",
    render: () => (
      <StatCard
        className="h-full"
        label="Requests"
        value={compact.format(KPIS.requests)}
        trend={{ value: "12 %", direction: "up" }}
        hint="vs. previous period"
        points={hourly.map((h) => h.requests)}
      />
    ),
  },
  errors: {
    title: "Errors",
    description: "Errors with trend",
    size: "s",
    render: () => (
      <StatCard
        className="h-full"
        label="Errors"
        value={KPIS.errors}
        trend={{ value: "8 %", direction: "up", goodDirection: "down" }}
        hint="vs. previous period"
        points={hourly.map((h) => h.errors)}
      />
    ),
  },
  latency: {
    title: "Latency",
    description: "p50, p95 and p99 over time",
    size: "l",
    render: () => (
      <LatencyChart
        className="h-full"
        title="Latency"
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
  devices: {
    title: "Devices",
    description: "Donut of device classes",
    size: "m",
    render: () => (
      <DonutChartCard
        className="h-full"
        title="Devices"
        data={devices}
        formatValue={(v) => compact.format(v)}
      />
    ),
  },
  routes: {
    title: "Top routes",
    description: "Bar list of the busiest routes",
    size: "m",
    render: () => (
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
  status: {
    title: "Status codes",
    description: "Share of each status class",
    size: "m",
    render: () => (
      <WidgetFrame title="Status codes">
        <DistributionBar
          label="Status codes"
          size="lg"
          segments={statusClasses}
        />
      </WidgetFrame>
    ),
  },
  cpu: {
    title: "CPU",
    description: "Gauge with thresholds",
    size: "s",
    render: () => (
      <WidgetFrame title="CPU">
        <Gauge
          className="self-center"
          label="CPU"
          value={46}
          unit="%"
          thresholds={[
            { value: 70, tone: "warning", label: "High" },
            { value: 90, tone: "danger", label: "Critical" },
          ]}
        />
      </WidgetFrame>
    ),
  },
  uptime: {
    title: "Uptime",
    description: "90 days, status-page style",
    size: "xl",
    render: () => (
      <WidgetFrame title="Uptime">
        <UptimeBars label="API" days={uptimeDays} />
      </WidgetFrame>
    ),
  },
  hours: {
    title: "Traffic by hour",
    description: "Heatmap of weekday and hour",
    size: "l",
    render: () => (
      <WidgetFrame title="Traffic by hour">
        <HourHeatmap label="Requests" values={weekHours} />
      </WidgetFrame>
    ),
  },
  funnel: {
    title: "Checkout funnel",
    description: "Conversion per step",
    size: "m",
    render: () => (
      <WidgetFrame title="Checkout funnel">
        <FunnelChart steps={funnel} formatValue={(v) => compact.format(v)} />
      </WidgetFrame>
    ),
  },
}

/** The widget type of a layout id (`latency-2` → `latency`). */
const typeOf = (id: string) => id.replace(/-\d+$/, "")

const INITIAL: DashboardLayoutItem[] = [
  { id: "requests-1", size: "s" },
  { id: "errors-1", size: "s" },
  { id: "devices-1", size: "l" },
  { id: "latency-1", size: "l" },
  { id: "routes-1", size: "l" },
]

/** An editable dashboard: switch to edit mode to drag, resize and remove widgets, add new ones from the widget picker, and pick the time range and auto-refresh; the layout would be saved from `onLayoutChange`. */
export default function DashboardBuilderBlock() {
  const [layout, setLayout] = React.useState(INITIAL)
  const [editing, setEditing] = React.useState(false)
  const [range, setRange] = React.useState("24h")
  const [refresh, setRefresh] = React.useState(0)
  const noop = React.useCallback(() => {}, [])

  function add(type: string) {
    const used = layout
      .filter((w) => typeOf(w.id) === type)
      .map((w) => Number(w.id.split("-").pop()))
    const id = `${type}-${Math.max(0, ...used) + 1}`
    setLayout([...layout, { id, size: CATALOG[type].size }])
  }

  const picker = (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
        <PlusIcon aria-hidden />
        Add widget
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Widgets</DropdownMenuLabel>
          {Object.entries(CATALOG).map(([type, w]) => (
            <DropdownMenuItem
              key={type}
              className="flex-col items-start gap-0"
              onClick={() => add(type)}
            >
              <span>{w.title}</span>
              <span className="text-xs text-muted-foreground">
                {w.description}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Production health"
        description="A custom dashboard of acme-production."
      >
        <div className="flex flex-wrap items-center gap-2">
          <TimeRangePicker value={range} onValueChange={setRange} />
          <RefreshPicker
            value={refresh}
            onValueChange={setRefresh}
            onRefresh={noop}
          />
          <Button
            variant={editing ? "default" : "outline"}
            size="sm"
            onClick={() => setEditing(!editing)}
          >
            {editing ? <CheckIcon aria-hidden /> : <PencilIcon aria-hidden />}
            {editing ? "Done" : "Edit"}
          </Button>
        </div>
      </PageHeader>
      {layout.length === 0 && !editing ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">
            This dashboard has no widgets yet.
          </p>
          {picker}
        </div>
      ) : (
        <DashboardGrid
          editing={editing}
          onLayoutChange={setLayout}
          addSlot={picker}
          widgets={layout.map((item) => {
            const type = CATALOG[typeOf(item.id)]
            return { ...item, title: type.title, content: type.render() }
          })}
        />
      )}
    </MockConsole>
  )
}
