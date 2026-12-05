"use client"

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis } from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** One dot: x and y, and an optional name for the tooltip. */
export interface ScatterPoint {
  x: number
  y: number
  label?: string
}

/** One group of dots with its legend label and colour. */
export interface ScatterSeries {
  key: string
  label: string
  /**
   * A CSS colour; defaults to `var(--chart-1)` … `var(--chart-5)` in order, grey from the sixth
   * on (never cycled), so fold small parts into "Other".
   */
  color?: string
  points: ScatterPoint[]
}

/** The texts of a scatter chart card. */
export interface ScatterChartCardLabels extends Partial<ChartCardLabels> {
  empty: string
  /** The series column of the table view. */
  series: string
  /** The name column of the table view. */
  name: string
  /** Accessible summary: `{title}`, `{count}`, `{x}`, `{y}`. */
  summary: string
}

export const SCATTER_CHART_CARD_LABELS: ScatterChartCardLabels = {
  empty: "No data",
  series: "Series",
  name: "Name",
  summary: "{title}: {count} points, {y} against {x}",
}

/**
 * A card with a scatter chart of two measures per item (size against duration, cost against
 * usage), one colour per series with a legend for more than one; each dot shows its name and both
 * values on hover. Dots are 8px with a ring of the card colour, so overlaps stay readable. The
 * header toggles to the points as a table; `loading` and `error` replace the chart with a
 * skeleton or a message.
 */
export function ScatterChartCard({
  title,
  description,
  action,
  footer,
  series,
  xLabel,
  yLabel,
  formatX: formatXProp,
  formatY: formatYProp,
  locale = "en-US",
  legend = series.length > 1,
  loading = false,
  error,
  defaultView = "chart",
  labels: custom,
  className,
  chartClassName,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  series: ScatterSeries[]
  /** Name of the x measure, e.g. "Response size (kB)". */
  xLabel: string
  /** Name of the y measure, e.g. "Duration (ms)". */
  yLabel: string
  formatX?: (value: number) => string
  formatY?: (value: number) => string
  /** Formats numbers when no formatter is given. */
  locale?: string
  legend?: boolean
  /** Show a skeleton while the data loads. */
  loading?: boolean
  /** A message instead of the chart when the data failed to load. */
  error?: React.ReactNode
  /** Open on the chart or on its points as a table. */
  defaultView?: "chart" | "table"
  labels?: Partial<ScatterChartCardLabels>
  className?: string
  /** Size of the chart; defaults to a 16rem high, full-width area. */
  chartClassName?: string
}) {
  const labels = { ...SCATTER_CHART_CARD_LABELS, ...custom }
  const formatX =
    formatXProp ?? ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const formatY =
    formatYProp ?? ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const config = Object.fromEntries(
    series.map((s, i) => [
      s.key,
      {
        label: s.label,
        color:
          s.color ??
          (i < 5 ? `var(--chart-${i + 1})` : "var(--muted-foreground)"),
      },
    ])
  ) satisfies ChartConfig
  const count = series.reduce((n, s) => n + s.points.length, 0)
  const summary = labels.summary
    .replace("{title}", title)
    .replace("{count}", String(count))
    .replace("{x}", xLabel)
    .replace("{y}", yLabel)
  const named = series.some((s) => s.points.some((p) => p.label))
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      empty={count === 0}
      loading={loading}
      error={error}
      defaultView={defaultView}
      labels={labels}
      className={className}
      legend={
        legend && count > 0 ? (
          <ChartLegend
            labels={labels}
            items={series.map((s) => ({
              key: s.key,
              label: s.label,
              color: config[s.key].color,
              marker: "dot",
            }))}
          />
        ) : undefined
      }
      table={{
        columns: [
          ...(series.length > 1
            ? [{ key: "series", label: labels.series }]
            : []),
          ...(named ? [{ key: "label", label: labels.name }] : []),
          {
            key: "x",
            label: xLabel,
            numeric: true,
            format: (v) => formatX(Number(v)),
          },
          {
            key: "y",
            label: yLabel,
            numeric: true,
            format: (v) => formatY(Number(v)),
          },
        ],
        rows: series.flatMap((s) =>
          s.points.map((p) => ({
            series: s.label,
            label: p.label,
            x: p.x,
            y: p.y,
          }))
        ),
      }}
    >
      <ChartContainer
        aria-hidden
        config={config}
        className={cn("aspect-auto h-64 w-full", chartClassName)}
      >
        <ScatterChart margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid />
          <XAxis
            type="number"
            dataKey="x"
            name={xLabel}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(v: number) => formatX(v)}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={yLabel}
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => formatY(v)}
          />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const item = payload?.[0]
              if (!active || !item) return null
              const point = item.payload as ScatterPoint & {
                series: string
              }
              return (
                <div className="grid min-w-32 gap-1 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                  <span className="font-medium">
                    {point.label ?? point.series}
                  </span>
                  <span className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{xLabel}</span>
                    <span className="font-mono tabular-nums">
                      {formatX(point.x)}
                    </span>
                  </span>
                  <span className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{yLabel}</span>
                    <span className="font-mono tabular-nums">
                      {formatY(point.y)}
                    </span>
                  </span>
                </div>
              )
            }}
          />
          {series.map((s) => (
            <Scatter
              key={s.key}
              name={s.key}
              dataKey="y"
              data={s.points.map((p) => ({ ...p, series: s.label }))}
              fill={`var(--color-${s.key})`}
              stroke="var(--card)"
              strokeWidth={2}
              shape="circle"
              isAnimationActive={false}
            />
          ))}
        </ScatterChart>
      </ChartContainer>
    </ChartCard>
  )
}
