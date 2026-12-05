"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  type ChartSeries,
  compactNumber,
  fill,
  percentFormat,
  withColors,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

/**
 * How the areas relate: `stacked` (parts of a growing whole), `percent` (shares, 100%),
 * `stream` (a streamgraph around a centre line: the shape of the mix over time, no absolute
 * axis) or `overlap` (each from zero, translucent; two or three series at most).
 */
export type AreaMode = "stacked" | "percent" | "stream" | "overlap"

/** The texts of the area chart card. */
export interface AreaChartCardLabels extends Partial<ChartCardLabels> {
  /** Accessible summary: `{title}`, `{mode}`, `{series}`, `{from}`, `{to}`. */
  summary: string
  modes: Record<AreaMode, string>
  period: string
  total: string
}

export const AREA_CHART_CARD_LABELS: AreaChartCardLabels = {
  summary: "{title}: {mode} areas of {series} from {from} to {to}",
  modes: {
    stacked: "stacked",
    percent: "100% stacked",
    stream: "streamgraph",
    overlap: "overlapping",
  },
  period: "Period",
  total: "Total",
}

/**
 * Areas of several series over time: stacked, 100% stacked, a streamgraph or overlapping.
 * Series take the palette in their order (at most five; fold the rest with `foldOther`), are
 * separated by a 1px surface line and hide through the legend without repainting the others.
 * The crosshair tooltip lists every series (with its share in percent mode) and the total.
 */
export function AreaChartCard({
  title,
  description,
  action,
  footer,
  data,
  categoryKey,
  series: seriesProp,
  mode = "stacked",
  curve = "monotone",
  locale = "en-US",
  formatValue,
  height = 288,
  showAxis,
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
  series: ChartSeries[]
  mode?: AreaMode
  curve?: "monotone" | "linear" | "step" | "basis"
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  /** The value axis; hidden for streamgraphs by default (it has no meaningful zero). */
  showAxis?: boolean
  bare?: boolean
  labels?: Partial<AreaChartCardLabels>
  className?: string
}) {
  const labels = { ...AREA_CHART_CARD_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const percent = percentFormat(locale)
  const [hidden, setHidden] = React.useState<string[]>([])
  const series = withColors(seriesProp) as (ChartSeries & { color: string })[]
  const visible = series.filter((s) => !hidden.includes(s.key))
  const config = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const axis = showAxis ?? mode !== "stream"
  const rows = data.map((row) => ({
    ...row,
    __total: visible.reduce((sum, s) => sum + (Number(row[s.key]) || 0), 0),
  }))
  const summary = fill(labels.summary, {
    title,
    mode: labels.modes[mode],
    series: visible.map((s) => s.label).join(", "),
    from: String(data[0]?.[categoryKey] ?? ""),
    to: String(data.at(-1)?.[categoryKey] ?? ""),
  })
  const stacked = mode !== "overlap"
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
          { key: categoryKey, label: labels.period },
          ...series.map((s) => ({
            key: s.key,
            label: s.label,
            numeric: true,
            format: (v: unknown) => (v == null ? "–" : format(Number(v))),
          })),
          {
            key: "__total",
            label: labels.total,
            numeric: true,
            format: (v: unknown) => format(Number(v)),
          },
        ],
        rows,
      }}
      legend={
        series.length > 1 ? (
          <ChartLegend
            items={series.map((s) => ({
              key: s.key,
              label: s.label,
              color: s.color,
            }))}
            hidden={hidden}
            onToggle={(key) =>
              setHidden((h) =>
                h.includes(key) ? h.filter((k) => k !== key) : [...h, key]
              )
            }
            labels={labels}
          />
        ) : undefined
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <AreaChart
          data={rows}
          stackOffset={
            mode === "percent"
              ? "expand"
              : mode === "stream"
                ? "silhouette"
                : undefined
          }
          margin={{ left: axis ? 0 : 8, right: 8, top: 8 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey={categoryKey}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={16}
          />
          <YAxis
            hide={!axis}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v: number) =>
              mode === "percent" ? percent(v) : format(v)
            }
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name, item) => {
                  const total =
                    Number((item.payload as Record<string, unknown>).__total) ||
                    1
                  return (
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
                        {mode === "percent" &&
                          ` · ${percent(Number(value) / total)}`}
                      </span>
                    </span>
                  )
                }}
              />
            }
          />
          {visible.map((s) => (
            <Area
              key={s.key}
              dataKey={s.key}
              type={curve}
              stackId={stacked ? "a" : undefined}
              stroke={stacked ? "var(--card)" : s.color}
              strokeWidth={stacked ? 1 : 2}
              fill={s.color}
              fillOpacity={stacked ? 0.85 : 0.18}
              activeDot={{
                r: 4,
                fill: s.color,
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </ChartCard>
  )
}
