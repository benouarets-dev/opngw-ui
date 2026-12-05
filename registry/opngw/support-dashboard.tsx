"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import * as React from "react"

import { formatMinutes, formatNumber } from "@/components/opngw/commerce-format"
import { DonutChartCard } from "@/components/opngw/donut-chart-card"
import { Gauge } from "@/components/opngw/gauge"
import { StatCard, type StatTrend } from "@/components/opngw/stat-card"
import { TimeSeriesCard } from "@/components/opngw/time-series-card"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { WidgetFrame } from "@/components/opngw/widget-frame"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The headline numbers of a period. */
export interface SupportMetrics {
  created: number
  solved: number
  /** Open tickets at the end of the period. */
  backlog: number
  /** Median first response in minutes. */
  firstResponse: number
  /** Median full resolution in minutes. */
  resolution?: number
  /** Share of tickets within SLA, 0–1. */
  slaCompliance: number
  /** CSAT, 0–100. */
  csat: number
}

/** One day (or hour) of ticket volume. */
export interface VolumePoint {
  at: string
  created: number
  solved: number
  backlog?: number
}

/** One agent of the leaderboard. */
export interface AgentStats {
  name: string
  email: string
  solved: number
  /** Median first response in minutes. */
  firstResponse: number
  /** 0–100. */
  csat: number
  /** Share within SLA, 0–1. */
  sla?: number
}

/** The texts of the support dashboard widgets. */
export interface SupportDashboardLabels {
  created: string
  solved: string
  backlog: string
  firstResponse: string
  resolution: string
  slaCompliance: string
  csat: string
  vsPrevious: string
  volume: string
  volumeDescription: string
  bars: string
  lines: string
  slaTitle: string
  slaDescription: string
  slaFirstResponse: string
  slaResolution: string
  channels: string
  channelsDescription: string
  leaderboard: string
  agent: string
  sortBy: string
}

export const SUPPORT_DASHBOARD_LABELS: SupportDashboardLabels = {
  created: "Tickets created",
  solved: "Tickets solved",
  backlog: "Open backlog",
  firstResponse: "First response",
  resolution: "Resolution time",
  slaCompliance: "SLA compliance",
  csat: "CSAT",
  vsPrevious: "vs. previous period",
  volume: "Ticket volume",
  volumeDescription: "Created and solved per day",
  bars: "Bars",
  lines: "Lines",
  slaTitle: "SLA compliance",
  slaDescription: "Tickets answered and solved within target",
  slaFirstResponse: "First response",
  slaResolution: "Resolution",
  channels: "By channel",
  channelsDescription: "Where tickets came from",
  leaderboard: "Agents",
  agent: "Agent",
  sortBy: "Sort by",
}

function trend(
  now: number,
  before: number | undefined,
  good: "up" | "down",
  locale: string
): StatTrend | undefined {
  if (before === undefined || before === 0) return undefined
  const change = (now - before) / before
  return {
    value: formatNumber(Math.abs(change), locale, {
      style: "percent",
      maximumFractionDigits: 1,
    }),
    direction: change > 0.001 ? "up" : change < -0.001 ? "down" : "flat",
    goodDirection: good,
  }
}

/**
 * The headline KPIs of a support team as stat cards: created, solved, backlog, first response,
 * SLA compliance and CSAT, each with its trend against `previous` (green when it moves the good
 * way) and an optional sparkline per metric.
 */
export function SupportKpis({
  metrics,
  previous,
  sparklines = {},
  locale = "en-US",
  labels: custom,
  className,
}: {
  metrics: SupportMetrics
  previous?: Partial<SupportMetrics>
  sparklines?: Partial<Record<keyof SupportMetrics, number[]>>
  locale?: string
  labels?: Partial<SupportDashboardLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_DASHBOARD_LABELS, ...custom }
  const pct = (v: number) =>
    formatNumber(v, locale, { style: "percent", maximumFractionDigits: 1 })
  const cards: {
    key: keyof SupportMetrics
    label: string
    value: string
    good: "up" | "down"
  }[] = [
    {
      key: "created",
      label: labels.created,
      value: formatNumber(metrics.created, locale),
      good: "down",
    },
    {
      key: "solved",
      label: labels.solved,
      value: formatNumber(metrics.solved, locale),
      good: "up",
    },
    {
      key: "backlog",
      label: labels.backlog,
      value: formatNumber(metrics.backlog, locale),
      good: "down",
    },
    {
      key: "firstResponse",
      label: labels.firstResponse,
      value: formatMinutes(metrics.firstResponse, locale),
      good: "down",
    },
    {
      key: "slaCompliance",
      label: labels.slaCompliance,
      value: pct(metrics.slaCompliance),
      good: "up",
    },
    {
      key: "csat",
      label: labels.csat,
      value: `${Math.round(metrics.csat)}%`,
      good: "up",
    },
  ]
  return (
    <div
      data-slot="support-kpis"
      className={cn(
        "grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6",
        className
      )}
    >
      {cards.map((c) => (
        <StatCard
          key={c.key}
          label={c.label}
          value={c.value}
          trend={trend(
            metrics[c.key] as number,
            previous?.[c.key] as number | undefined,
            c.good,
            locale
          )}
          hint={previous ? labels.vsPrevious : undefined}
          points={sparklines[c.key]}
        />
      ))}
    </div>
  )
}

/**
 * Tickets created and solved over time (and the backlog as a line when given), as bars or lines
 * with a toggle in the header.
 */
export function TicketVolumeChart({
  data,
  defaultKind = "bar",
  labels: custom,
  className,
}: {
  data: VolumePoint[]
  defaultKind?: "bar" | "line"
  labels?: Partial<SupportDashboardLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_DASHBOARD_LABELS, ...custom }
  const [kind, setKind] = React.useState(defaultKind)
  const series = [
    { key: "created", label: labels.created, color: "var(--chart-1)" },
    { key: "solved", label: labels.solved, color: "var(--chart-3)" },
    ...(data.some((d) => d.backlog !== undefined)
      ? [{ key: "backlog", label: labels.backlog, color: "var(--chart-2)" }]
      : []),
  ]
  return (
    <TimeSeriesCard
      title={labels.volume}
      description={labels.volumeDescription}
      data={data as unknown as Record<string, string | number | null>[]}
      series={series}
      kind={kind}
      stacked={false}
      className={className}
      action={
        <div role="group" aria-label={labels.volume} className="flex gap-1">
          {(["bar", "line"] as const).map((k) => (
            <Button
              key={k}
              size="xs"
              variant={kind === k ? "secondary" : "ghost"}
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k === "bar" ? labels.bars : labels.lines}
            </Button>
          ))}
        </div>
      }
    />
  )
}

/** SLA compliance as two gauges (first response, resolution) against a target share. */
export function SlaComplianceWidget({
  firstResponse,
  resolution,
  target = 0.9,
  labels: custom,
  className,
}: {
  /** 0–1. */
  firstResponse: number
  /** 0–1. */
  resolution: number
  target?: number
  labels?: Partial<SupportDashboardLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_DASHBOARD_LABELS, ...custom }
  const thresholds = [
    { value: 0, tone: "danger" as const },
    { value: Math.round(target * 100) - 10, tone: "warning" as const },
    { value: Math.round(target * 100), tone: "success" as const },
  ]
  return (
    <WidgetFrame
      title={labels.slaTitle}
      description={labels.slaDescription}
      className={className}
    >
      <div className="flex flex-wrap items-center justify-around gap-4">
        <Gauge
          value={firstResponse * 100}
          label={labels.slaFirstResponse}
          unit="%"
          thresholds={thresholds}
        />
        <Gauge
          value={resolution * 100}
          label={labels.slaResolution}
          unit="%"
          thresholds={thresholds}
        />
      </div>
    </WidgetFrame>
  )
}

/** Tickets by channel (email, chat, web form, …) as a donut. */
export function ChannelBreakdown({
  data,
  locale = "en-US",
  labels: custom,
  className,
}: {
  data: { channel: string; tickets: number }[]
  locale?: string
  labels?: Partial<SupportDashboardLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_DASHBOARD_LABELS, ...custom }
  return (
    <DonutChartCard
      title={labels.channels}
      description={labels.channelsDescription}
      data={data.map((d) => ({
        key: d.channel,
        label: d.channel,
        value: d.tickets,
      }))}
      formatValue={(v) => formatNumber(v, locale)}
      className={className}
    />
  )
}

type SortKey = "solved" | "firstResponse" | "csat"

/**
 * The agents' leaderboard: solved tickets, median first response, CSAT and SLA share, sortable
 * by clicking the headers (first response ascending, the others descending).
 */
export function AgentLeaderboard({
  agents,
  locale = "en-US",
  labels: custom,
  className,
}: {
  agents: AgentStats[]
  locale?: string
  labels?: Partial<SupportDashboardLabels>
  className?: string
}) {
  const labels = { ...SUPPORT_DASHBOARD_LABELS, ...custom }
  const [sort, setSort] = React.useState<SortKey>("solved")
  const sorted = [...agents].sort((a, b) =>
    sort === "firstResponse" ? a[sort] - b[sort] : b[sort] - a[sort]
  )
  const max = Math.max(1, ...agents.map((a) => a.solved))
  const head = (key: SortKey, label: string) => (
    <th
      className="px-3 py-2 text-right font-medium"
      aria-sort={
        sort === key
          ? key === "firstResponse"
            ? "ascending"
            : "descending"
          : undefined
      }
    >
      <button
        type="button"
        onClick={() => setSort(key)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-foreground",
          sort === key && "text-foreground"
        )}
      >
        {label}
        {sort === key &&
          (key === "firstResponse" ? (
            <ArrowUpIcon aria-hidden className="size-3" />
          ) : (
            <ArrowDownIcon aria-hidden className="size-3" />
          ))}
      </button>
    </th>
  )
  return (
    <WidgetFrame
      title={labels.leaderboard}
      className={className}
      contentClassName="px-0"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">{labels.agent}</th>
              {head("solved", labels.solved)}
              {head("firstResponse", labels.firstResponse)}
              {head("csat", labels.csat)}
            </tr>
          </thead>
          <tbody>
            {sorted.map((a) => (
              <tr key={a.email} className="border-t">
                <td className="px-3 py-2">
                  <span className="flex items-center gap-2">
                    <UserAvatar
                      name={a.name}
                      email={a.email}
                      className="size-6 rounded-full"
                    />
                    <span className="whitespace-nowrap">{a.name}</span>
                  </span>
                </td>
                <td className="px-3 py-2 text-right">
                  <span className="inline-flex items-center justify-end gap-2">
                    <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:block">
                      <span
                        className="block h-full rounded-full bg-[var(--chart-1)]"
                        style={{ width: `${(a.solved / max) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 tabular-nums">{a.solved}</span>
                  </span>
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap tabular-nums">
                  {formatMinutes(a.firstResponse, locale)}
                </td>
                <td
                  className={cn(
                    "px-3 py-2 text-right tabular-nums",
                    a.csat >= 90
                      ? "text-success"
                      : a.csat < 75
                        ? "text-destructive"
                        : undefined
                  )}
                >
                  {Math.round(a.csat)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </WidgetFrame>
  )
}
