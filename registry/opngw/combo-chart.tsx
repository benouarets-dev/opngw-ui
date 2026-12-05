"use client"

import * as React from "react"
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  type ChartSeries,
  compactNumber,
  fill,
  withColors,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

/** A series of a combo chart: drawn as bars or as a line, on the shared axis. */
export interface ComboSeries extends ChartSeries {
  type: "bar" | "line"
  /** A dashed line (targets, plans, last period). */
  dashed?: boolean
}

/** The texts of the combo chart. */
export interface ComboChartLabels extends Partial<ChartCardLabels> {
  /** Accessible summary: `{title}`, `{bars}`, `{lines}`, `{from}`, `{to}`. */
  summary: string
  category: string
}

export const COMBO_CHART_LABELS: ComboChartLabels = {
  summary: "{title}: bars of {bars} and lines of {lines} from {from} to {to}",
  category: "Period",
}

/**
 * Bars and lines on ONE value axis: volumes as bars, a related measure of the same unit as a
 * line (signups and activations, actual and plan, this and last period dashed). There is no
 * second axis by design; two measures of different units belong in two charts (`SmallMultiples`)
 * or indexed to a common base. Bars can be stacked; series hide through the legend and keep
 * their colours; a crosshair tooltip lists every series of the hovered period.
 */
export function ComboChart({
  title,
  description,
  action,
  footer,
  data,
  categoryKey,
  series: seriesProp,
  stackBars = false,
  curve = "monotone",
  showDots = false,
  locale = "en-US",
  formatValue,
  height = 288,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: Record<string, string | number | null>[]
  categoryKey: string
  /** Bars first, then lines, at most five. */
  series: ComboSeries[]
  stackBars?: boolean
  curve?: "monotone" | "linear" | "step"
  showDots?: boolean
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<ComboChartLabels>
  className?: string
}) {
  const labels = { ...COMBO_CHART_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const [hidden, setHidden] = React.useState<string[]>([])
  const series = withColors(seriesProp) as (ComboSeries & { color: string })[]
  const config = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const bars = series.filter((s) => s.type === "bar")
  const lines = series.filter((s) => s.type === "line")
  const summary = fill(labels.summary, {
    title,
    bars: bars.map((s) => s.label).join(", "),
    lines: lines.map((s) => s.label).join(", "),
    from: String(data[0]?.[categoryKey] ?? ""),
    to: String(data.at(-1)?.[categoryKey] ?? ""),
  })
  const visibleBars = bars.filter((s) => !hidden.includes(s.key))
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      bare={bare}
      labels={labels}
      className={className}
      empty={data.length === 0}
      table={{
        columns: [
          { key: categoryKey, label: labels.category },
          ...series.map((s) => ({
            key: s.key,
            label: s.label,
            numeric: true,
            format: (v: unknown) => (v == null ? "–" : format(Number(v))),
          })),
        ],
        rows: data,
      }}
      legend={
        <ChartLegend
          items={series.map((s) => ({
            key: s.key,
            label: s.label,
            color: s.color,
            marker: s.type === "line" ? "line" : "square",
            dashed: s.dashed,
          }))}
          hidden={hidden}
          onToggle={(key) =>
            setHidden((h) =>
              h.includes(key) ? h.filter((k) => k !== key) : [...h, key]
            )
          }
          labels={labels}
        />
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey={categoryKey}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v: number) => format(v)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span
                        aria-hidden
                        className="size-2.5 rounded-[2px]"
                        style={{ background: config[String(name)]?.color }}
                      />
                      {config[String(name)]?.label}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {format(Number(value))}
                    </span>
                  </span>
                )}
              />
            }
          />
          {visibleBars.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              fill={s.color}
              stackId={stackBars ? "bars" : undefined}
              radius={
                !stackBars || i === visibleBars.length - 1
                  ? [4, 4, 0, 0]
                  : [0, 0, 0, 0]
              }
              stroke={stackBars ? "var(--card)" : undefined}
              strokeWidth={stackBars ? 1 : 0}
              maxBarSize={40}
              isAnimationActive={false}
            />
          ))}
          {lines
            .filter((s) => !hidden.includes(s.key))
            .map((s) => (
              <Line
                key={s.key}
                dataKey={s.key}
                type={curve}
                stroke={s.color}
                strokeWidth={2}
                strokeDasharray={s.dashed ? "5 4" : undefined}
                dot={
                  showDots
                    ? {
                        r: 3,
                        fill: s.color,
                        stroke: "var(--card)",
                        strokeWidth: 2,
                      }
                    : false
                }
                activeDot={{ r: 4, stroke: "var(--card)", strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
        </ComposedChart>
      </ChartContainer>
    </ChartCard>
  )
}
