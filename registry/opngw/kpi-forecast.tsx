"use client"

import { TargetIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react"
import * as React from "react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import {
  compactNumber,
  fill,
  niceTicks,
  percentFormat,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** A period of the KPI: the actual value until now, the forecast (with a band) after. */
export interface KpiPoint {
  label: string
  actual: number | null
  forecast?: number | null
  /** Lower end of the forecast band. */
  low?: number | null
  /** Upper end of the forecast band. */
  high?: number | null
}

/** The texts of the KPI forecast. */
export interface KpiForecastLabels extends Partial<ChartCardLabels> {
  actual: string
  forecast: string
  band: string
  target: string
  period: string
  /** "{value} of {target} target". */
  ofTarget: string
  /** Forecast line: `{value}`, `{low}`, `{high}`. */
  projected: string
  onTrack: string
  offTrack: string
  /** Gap to target: `{value}`. */
  gap: string
  /** Accessible summary: `{title}`, `{value}`, `{target}`, `{forecast}`, `{status}`. */
  summary: string
}

export const KPI_FORECAST_LABELS: KpiForecastLabels = {
  actual: "Actual",
  forecast: "Forecast",
  band: "Forecast range",
  target: "Target",
  period: "Period",
  ofTarget: "{value} of {target} target",
  projected: "Projected {value} ({low}–{high})",
  onTrack: "On track",
  offTrack: "At risk",
  gap: "{value} to target",
  summary:
    "{title}: {value} now, target {target}, forecast {forecast}, {status}",
}

/**
 * A KPI against its target with a forecast: the headline value, its share of the target, the
 * projected end value with its range and an on-track / at-risk status (icon and text, never
 * colour alone). `variant="chart"` adds the trend: the actual line, the forecast dashed with
 * its band, the target as a reference line; `"compact"` is a progress bar with the forecast
 * marker. `lowerIsBetter` flips the status for costs and latency.
 */
export function KpiForecast({
  title,
  description,
  action,
  data,
  target,
  value: valueProp,
  variant = "chart",
  lowerIsBetter = false,
  locale = "en-US",
  formatValue,
  height = 200,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  data: KpiPoint[]
  target: number
  /** The headline value; defaults to the last actual. */
  value?: number
  variant?: "chart" | "compact"
  lowerIsBetter?: boolean
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<KpiForecastLabels>
  className?: string
}) {
  const labels = { ...KPI_FORECAST_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const percent = percentFormat(locale)
  const actuals = data.filter((d) => d.actual !== null)
  const value = valueProp ?? actuals.at(-1)?.actual ?? 0
  const last = data.at(-1)
  const projected = last?.forecast ?? value
  const low = last?.low ?? projected
  const high = last?.high ?? projected
  const onTrack = lowerIsBetter ? projected <= target : projected >= target
  const status = onTrack ? labels.onTrack : labels.offTrack
  const share = target ? value / target : 0
  const rows = data.map((d) => ({
    ...d,
    band: d.low != null && d.high != null ? [d.low, d.high] : null,
  }))
  // A nice value axis that always includes the target line.
  const extent = [
    target,
    ...data.flatMap((d) => [d.actual, d.forecast, d.low, d.high]),
  ].filter((v): v is number => typeof v === "number")
  const axis = niceTicks(Math.min(...extent), Math.max(...extent), 4)
  const config = {
    actual: { label: labels.actual, color: "var(--chart-1)" },
    forecast: { label: labels.forecast, color: "var(--chart-1)" },
    band: { label: labels.band, color: "var(--chart-1)" },
  } satisfies ChartConfig
  const summary = fill(labels.summary, {
    title,
    value: format(value),
    target: format(target),
    forecast: format(projected),
    status,
  })
  const StatusIcon =
    onTrack !== lowerIsBetter ? TrendingUpIcon : TrendingDownIcon
  const headline = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">
          {format(value)}
        </span>
        <span className="text-xs text-muted-foreground">
          {fill(labels.ofTarget, {
            value: percent(share),
            target: format(target),
          })}
        </span>
      </div>
      <div className="flex flex-col items-end gap-1 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
            onTrack
              ? "border-success/30 bg-success/10 text-success"
              : "border-warning/30 bg-warning/10 text-warning"
          )}
        >
          <StatusIcon aria-hidden className="size-3.5" />
          {status}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {fill(labels.projected, {
            value: format(projected),
            low: format(low),
            high: format(high),
          })}
        </span>
      </div>
    </div>
  )
  if (variant === "compact") {
    const max = Math.max(target, high, value) * 1.05 || 1
    const pos = (v: number) => `${Math.min(100, (v / max) * 100)}%`
    return (
      <ChartCard
        title={title}
        description={description}
        action={action}
        summary={summary}
        bare={bare}
        labels={labels}
        className={className}
        tableToggle={false}
      >
        <div className="flex flex-col gap-3">
          {headline}
          <div className="relative h-3 rounded-full bg-muted" aria-hidden>
            <div
              className="absolute inset-y-0 rounded-full opacity-25"
              style={{
                left: pos(low),
                width: `calc(${pos(high)} - ${pos(low)})`,
                background: "var(--chart-1)",
              }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ width: pos(value), background: "var(--chart-1)" }}
            />
            <div
              className="absolute -inset-y-1 w-0 border-l-2 border-dashed"
              style={{ left: pos(projected), borderColor: "var(--chart-1)" }}
            />
            <div
              className="absolute -inset-y-1.5 w-0.5 rounded bg-foreground"
              style={{ left: pos(target) }}
            />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-[2px] bg-[var(--chart-1)]"
              />
              {labels.actual}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="h-3 w-0 border-l-2 border-dashed border-[var(--chart-1)]"
              />
              {labels.forecast}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TargetIcon aria-hidden className="size-3" />
              {labels.target} {format(target)}
            </span>
          </div>
        </div>
      </ChartCard>
    )
  }
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      summary={summary}
      bare={bare}
      labels={labels}
      className={className}
      legend={headline}
      table={{
        columns: [
          { key: "label", label: labels.period },
          {
            key: "actual",
            label: labels.actual,
            numeric: true,
            format: (v) => (v == null ? "–" : format(Number(v))),
          },
          {
            key: "forecast",
            label: labels.forecast,
            numeric: true,
            format: (v) => (v == null ? "–" : format(Number(v))),
          },
          {
            key: "low",
            label: `${labels.band} ↓`,
            numeric: true,
            format: (v) => (v == null ? "–" : format(Number(v))),
          },
          {
            key: "high",
            label: `${labels.band} ↑`,
            numeric: true,
            format: (v) => (v == null ? "–" : format(Number(v))),
          },
        ],
        rows: data as unknown as Record<string, unknown>[],
      }}
      footer={
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-3 bg-[var(--chart-1)]" />
            {labels.actual}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="w-3 border-t-2 border-dashed border-[var(--chart-1)]"
            />
            {labels.forecast}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2.5 rounded-[2px] bg-[var(--chart-1)] opacity-25"
            />
            {labels.band}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="w-3 border-t-2 border-foreground" />
            {labels.target}
          </span>
        </span>
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <ComposedChart data={rows} margin={{ left: 0, right: 8, top: 12 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={12}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            domain={[axis.min, axis.max]}
            ticks={axis.ticks}
            tickFormatter={(v: number) => format(v)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(v, name) => {
                  if (v == null) return null
                  const text = Array.isArray(v)
                    ? `${format(Number(v[0]))}–${format(Number(v[1]))}`
                    : format(Number(v))
                  return (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">
                        {config[name as keyof typeof config]?.label}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {text}
                      </span>
                    </span>
                  )
                }}
              />
            }
          />
          <Area
            dataKey="band"
            stroke="none"
            fill="var(--chart-1)"
            fillOpacity={0.14}
            isAnimationActive={false}
            connectNulls={false}
          />
          <ReferenceLine
            y={target}
            stroke="var(--foreground)"
            strokeWidth={1.5}
            label={{
              value: `${labels.target} ${format(target)}`,
              position: "insideTopLeft",
              className: "fill-muted-foreground text-xs",
            }}
          />
          <Line
            dataKey="actual"
            type="monotone"
            stroke="var(--chart-1)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="forecast"
            type="monotone"
            stroke="var(--chart-1)"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
    </ChartCard>
  )
}
