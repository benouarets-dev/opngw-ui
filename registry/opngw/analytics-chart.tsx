"use client"

import * as React from "react"
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartColumnIcon, TableIcon } from "lucide-react"

import { changeOf, fillLabel } from "@/components/opngw/analytics-format"
import { ChartDataTable } from "@/components/opngw/chart-card"
import { type ChartConfig, ChartContainer } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One time bucket of the chart (the start of the hour, day or week as epoch milliseconds). */
export interface AnalyticsChartPoint {
  at: number
  visitors: number
  pageviews: number
  /** The same bucket of the comparison period. */
  previousVisitors?: number
  previousPageviews?: number
}

/** A marker on the time axis: a deploy, a campaign, an incident. */
export interface AnalyticsAnnotation {
  at: number
  label: string
  /** `deploy` and `campaign` get their own colours; anything else the third. */
  kind?: "deploy" | "campaign" | (string & {})
}

export type AnalyticsGranularity = "hour" | "day" | "week"
export type AnalyticsSeries = "visitors" | "pageviews"

/** The texts of the analytics chart. */
export interface AnalyticsChartLabels {
  visitors: string
  pageviews: string
  previous: string
  hour: string
  day: string
  week: string
  bar: string
  area: string
  granularity: string
  kind: string
  series: string
  empty: string
  deploy: string
  campaign: string
  /** The legend entry of other annotations. */
  annotation: string
  /** Accessible summary: `{visitors}`, `{pageviews}`, `{count}` buckets, `{peak}`, `{peakAt}`. */
  summary: string
  /** The toggle to the data as a table and back. */
  viewTable: string
  viewChart: string
  /** The date column of the table view. */
  date: string
  /** Announced while `loading`. */
  loading: string
}

export const ANALYTICS_CHART_LABELS: AnalyticsChartLabels = {
  visitors: "Visitors",
  pageviews: "Pageviews",
  previous: "Previous period",
  hour: "Hourly",
  day: "Daily",
  week: "Weekly",
  bar: "Bars",
  area: "Area",
  granularity: "Granularity",
  kind: "Chart type",
  series: "Series",
  empty: "No data for this time range",
  deploy: "Deploy",
  campaign: "Campaign",
  annotation: "Note",
  summary:
    "{visitors} visitors and {pageviews} pageviews in {count} intervals; busiest {peakAt} with {peak} visitors",
  viewTable: "View as table",
  viewChart: "View as chart",
  date: "Date",
  loading: "Loading chart",
}

const SERIES_COLOR: Record<AnalyticsSeries, string> = {
  visitors: "var(--chart-1)",
  pageviews: "var(--chart-2)",
}

const ANNOTATION_COLOR = (kind?: string) =>
  kind === "deploy"
    ? "var(--chart-4)"
    : kind === "campaign"
      ? "var(--chart-3)"
      : "var(--chart-5)"

/** A small segmented control of the chart's toolbar. */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  multiple,
}: {
  label: string
  value: T | T[]
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  multiple?: boolean
}) {
  const selected = (v: T) =>
    Array.isArray(value) ? value.includes(v) : value === v
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={multiple ? selected(o.value) : undefined}
          aria-current={!multiple && selected(o.value) ? "true" : undefined}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-6 rounded-md px-2 text-xs font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            selected(o.value)
              ? "bg-background text-foreground shadow-xs ring-1 ring-foreground/10"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Visitors and pageviews over time, the core chart of a web-analytics dashboard: bars or areas
 * per hour, day or week, the comparison period as dashed lines, annotations (deploys, campaigns)
 * as markers on the time axis and a crosshair tooltip with the values, the previous period's and
 * the change. Prop-driven: the parent aggregates the buckets for the granularity it is given.
 */
export function AnalyticsChart({
  data,
  annotations = [],
  granularity = "day",
  onGranularityChange,
  granularities = ["hour", "day", "week"],
  kind: kindProp,
  defaultKind = "bar",
  onKindChange,
  series: seriesProp,
  defaultSeries = ["visitors", "pageviews"],
  onSeriesChange,
  compare = false,
  loading = false,
  view: viewProp,
  defaultView = "chart",
  onViewChange,
  locale = "en-US",
  timeZone,
  labels: custom,
  className,
}: {
  /** Oldest first. */
  data: AnalyticsChartPoint[]
  annotations?: AnalyticsAnnotation[]
  granularity?: AnalyticsGranularity
  onGranularityChange?: (granularity: AnalyticsGranularity) => void
  /** The granularities offered (a year has no hourly view). */
  granularities?: AnalyticsGranularity[]
  kind?: "bar" | "area"
  defaultKind?: "bar" | "area"
  onKindChange?: (kind: "bar" | "area") => void
  series?: AnalyticsSeries[]
  defaultSeries?: AnalyticsSeries[]
  onSeriesChange?: (series: AnalyticsSeries[]) => void
  /** Draw the comparison period (the `previous*` values) as dashed lines. */
  compare?: boolean
  /** Shows a skeleton instead of the chart while the buckets load. */
  loading?: boolean
  /** The chart or its data as a table (the accessible alternative); controlled or not. */
  view?: "chart" | "table"
  defaultView?: "chart" | "table"
  onViewChange?: (view: "chart" | "table") => void
  /** Formats dates and numbers. */
  locale?: string
  /** IANA time zone of the dates, e.g. the site's; the viewer's by default. */
  timeZone?: string
  labels?: Partial<AnalyticsChartLabels>
  className?: string
}) {
  const labels = { ...ANALYTICS_CHART_LABELS, ...custom }
  const [kindState, setKindState] = React.useState(defaultKind)
  const kind = kindProp ?? kindState
  const [seriesState, setSeriesState] = React.useState(defaultSeries)
  const series = seriesProp ?? seriesState
  const [viewState, setViewState] = React.useState(defaultView)
  const view = viewProp ?? viewState
  const setView = (next: "chart" | "table") => {
    setViewState(next)
    onViewChange?.(next)
  }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  })
  const axisFormat = new Intl.DateTimeFormat(
    locale,
    granularity === "hour"
      ? { hour: "2-digit", minute: "2-digit", timeZone }
      : { month: "short", day: "numeric", timeZone }
  )
  const longFormat = new Intl.DateTimeFormat(
    locale,
    granularity === "hour"
      ? {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone,
        }
      : {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric",
          timeZone,
        }
  )
  const config = {
    visitors: { label: labels.visitors, color: SERIES_COLOR.visitors },
    pageviews: { label: labels.pageviews, color: SERIES_COLOR.pageviews },
  } satisfies ChartConfig

  // Each annotation snaps to the bucket it falls into.
  const marks = new Map<number, AnalyticsAnnotation[]>()
  for (const a of annotations) {
    let bucket: number | undefined
    for (const p of data) {
      if (p.at <= a.at) bucket = p.at
      else break
    }
    if (bucket === undefined) continue
    marks.set(bucket, [...(marks.get(bucket) ?? []), a])
  }

  const totals = data.reduce(
    (t, p) => ({
      visitors: t.visitors + p.visitors,
      pageviews: t.pageviews + p.pageviews,
    }),
    { visitors: 0, pageviews: 0 }
  )
  const peak = data.reduce<AnalyticsChartPoint | undefined>(
    (best, p) => (!best || p.visitors > best.visitors ? p : best),
    undefined
  )
  const dense = data.length > 45

  const summary = fillLabel(labels.summary, {
    visitors: number.format(totals.visitors),
    pageviews: number.format(totals.pageviews),
    count: data.length,
    peak: number.format(peak?.visitors ?? 0),
    peakAt: peak ? longFormat.format(peak.at) : "–",
  })

  const toggleSeries = (s: AnalyticsSeries) => {
    const next = series.includes(s)
      ? series.filter((x) => x !== s)
      : [...series, s]
    if (next.length === 0) return
    const ordered = (["visitors", "pageviews"] as const).filter((x) =>
      next.includes(x)
    )
    setSeriesState(ordered)
    onSeriesChange?.(ordered)
  }
  // Pageviews are drawn first, so the visitors (the smaller number) sit in front.
  const drawn = (["pageviews", "visitors"] as const).filter((s) =>
    series.includes(s)
  )

  return (
    <div
      data-slot="analytics-chart"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={labels.series}
          multiple
          value={series}
          onChange={toggleSeries}
          options={[
            { value: "visitors", label: labels.visitors },
            { value: "pageviews", label: labels.pageviews },
          ]}
        />
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {granularities.length > 1 && (
            <Segmented
              label={labels.granularity}
              value={granularity}
              onChange={(g) => onGranularityChange?.(g)}
              options={granularities.map((g) => ({
                value: g,
                label: labels[g],
              }))}
            />
          )}
          <Segmented
            label={labels.kind}
            value={kind}
            onChange={(k) => {
              setKindState(k)
              onKindChange?.(k)
            }}
            options={[
              { value: "bar", label: labels.bar },
              { value: "area", label: labels.area },
            ]}
          />
          <button
            type="button"
            aria-pressed={view === "table"}
            aria-label={view === "table" ? labels.viewChart : labels.viewTable}
            title={view === "table" ? labels.viewChart : labels.viewTable}
            disabled={loading || data.length === 0}
            onClick={() => setView(view === "table" ? "chart" : "table")}
            className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
          >
            {view === "table" ? <ChartColumnIcon /> : <TableIcon />}
          </button>
        </div>
      </div>
      {loading ? (
        <div role="status" aria-label={labels.loading} className="h-72">
          <Skeleton className="size-full" />
        </div>
      ) : data.length === 0 ? (
        <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
          {labels.empty}
        </div>
      ) : view === "table" ? (
        <ChartDataTable
          className="max-h-72"
          caption={summary}
          data={{
            columns: [
              {
                key: "at",
                label: labels.date,
                format: (v) => longFormat.format(v as number),
              },
              ...series.flatMap((s) => {
                const fmt = (v: unknown) =>
                  v === undefined ? "–" : number.format(v as number)
                const prevKey =
                  s === "visitors" ? "previousVisitors" : "previousPageviews"
                return [
                  { key: s, label: labels[s], numeric: true, format: fmt },
                  ...(compare
                    ? [
                        {
                          key: prevKey,
                          label: `${labels[s]} (${labels.previous})`,
                          numeric: true,
                          format: fmt,
                        },
                      ]
                    : []),
                ]
              }),
            ],
            rows: data as unknown as Record<string, unknown>[],
          }}
        />
      ) : (
        <div role="img" aria-label={summary}>
          <ChartContainer
            config={config}
            className="aspect-auto h-72 w-full"
            aria-hidden
          >
            <ComposedChart
              data={data}
              margin={{ left: 0, right: 8, top: 16 }}
              // Many points (90 days on a phone): no gaps, so the bars stay visible.
              barGap={dense ? 0 : 2}
              barCategoryGap={dense ? "4%" : "18%"}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="at"
                tickLine={false}
                axisLine={false}
                minTickGap={40}
                tickMargin={8}
                tickFormatter={(v: number) => axisFormat.format(v)}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(v: number) =>
                  new Intl.NumberFormat(locale ?? "en-US", {
                    notation: "compact",
                  }).format(v)
                }
              />
              <Tooltip
                cursor={{
                  stroke: "var(--muted-foreground)",
                  strokeDasharray: "3 3",
                  fill: "color-mix(in oklch, var(--muted) 60%, transparent)",
                }}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as
                    AnalyticsChartPoint | undefined
                  if (!active || !point) return null
                  const notes = marks.get(point.at) ?? []
                  return (
                    <div className="grid min-w-44 gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-xl">
                      <div className="font-medium">
                        {longFormat.format(point.at)}
                      </div>
                      {series.map((s) => {
                        const value = point[s]
                        const prev =
                          s === "visitors"
                            ? point.previousVisitors
                            : point.previousPageviews
                        const change = compare
                          ? changeOf(value, prev)
                          : undefined
                        return (
                          <div key={s} className="grid gap-0.5">
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden
                                className="size-2.5 rounded-[2px]"
                                style={{ background: SERIES_COLOR[s] }}
                              />
                              <span className="text-muted-foreground">
                                {labels[s]}
                              </span>
                              <span className="ml-auto font-mono font-medium tabular-nums">
                                {number.format(value)}
                              </span>
                            </div>
                            {compare && prev !== undefined && (
                              <div className="flex items-center gap-2 pl-4.5 text-muted-foreground">
                                <span>{labels.previous}</span>
                                <span className="ml-auto font-mono tabular-nums">
                                  {number.format(prev)}
                                  {change &&
                                    ` (${percent.format(change.delta)})`}
                                </span>
                              </div>
                            )}
                          </div>
                        )
                      })}
                      {notes.map((n, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 border-t pt-1"
                        >
                          <span
                            aria-hidden
                            className="size-2 rounded-full"
                            style={{ background: ANNOTATION_COLOR(n.kind) }}
                          />
                          <span>{n.label}</span>
                        </div>
                      ))}
                    </div>
                  )
                }}
              />
              {drawn.map((s) =>
                kind === "bar" ? (
                  <Bar
                    key={s}
                    dataKey={s}
                    fill={`var(--color-${s})`}
                    fillOpacity={s === "pageviews" ? 0.45 : 1}
                    radius={dense ? 0 : [4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                ) : (
                  <Area
                    key={s}
                    dataKey={s}
                    type="monotone"
                    stroke={`var(--color-${s})`}
                    fill={`var(--color-${s})`}
                    fillOpacity={0.15}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                )
              )}
              {compare &&
                drawn.map((s) => (
                  <Line
                    key={`previous-${s}`}
                    dataKey={
                      s === "visitors"
                        ? "previousVisitors"
                        : "previousPageviews"
                    }
                    type="monotone"
                    stroke={`var(--color-${s})`}
                    strokeOpacity={0.8}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={false}
                    isAnimationActive={false}
                  />
                ))}
              {[...marks.entries()].map(([at, notes]) => (
                <ReferenceLine
                  key={at}
                  x={at}
                  stroke={ANNOTATION_COLOR(notes[0].kind)}
                  strokeDasharray="2 3"
                  ifOverflow="extendDomain"
                  label={({
                    viewBox,
                  }: {
                    viewBox?: { x?: number; y?: number }
                  }) => (
                    <g>
                      <circle
                        cx={viewBox?.x ?? 0}
                        cy={(viewBox?.y ?? 0) - 6}
                        r={5}
                        fill={ANNOTATION_COLOR(notes[0].kind)}
                        stroke="var(--background)"
                        strokeWidth={1.5}
                      >
                        <title>{notes.map((n) => n.label).join(", ")}</title>
                      </circle>
                    </g>
                  )}
                />
              ))}
            </ComposedChart>
          </ChartContainer>
        </div>
      )}
      <div
        aria-hidden
        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
      >
        {drawn
          .slice()
          .reverse()
          .map((s) => (
            <span key={s} className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[2px]"
                style={{ background: SERIES_COLOR[s] }}
              />
              {labels[s]}
            </span>
          ))}
        {compare && (
          <span className="flex items-center gap-1.5">
            <svg width="16" height="4" className="text-muted-foreground">
              <line
                x1="0"
                y1="2"
                x2="16"
                y2="2"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </svg>
            {labels.previous}
          </span>
        )}
        {[...new Set(annotations.map((a) => a.kind ?? "other"))].map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ background: ANNOTATION_COLOR(k) }}
            />
            {k === "deploy"
              ? labels.deploy
              : k === "campaign"
                ? labels.campaign
                : labels.annotation}
          </span>
        ))}
      </div>
    </div>
  )
}
