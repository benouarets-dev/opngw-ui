"use client"

import { CartesianGrid, Scatter, ScatterChart, XAxis, YAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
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
export interface ScatterChartCardLabels {
  empty: string
  /** Accessible summary: `{title}`, `{count}`, `{x}`, `{y}`. */
  summary: string
}

export const SCATTER_CHART_CARD_LABELS: ScatterChartCardLabels = {
  empty: "No data",
  summary: "{title}: {count} points, {y} against {x}",
}

/**
 * A card with a scatter chart of two measures per item (size against duration, cost against
 * usage), one colour per series with a legend for more than one; each dot shows its name and both
 * values on hover. Dots are 8px with a ring of the card colour, so overlaps stay readable.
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
  locale = "en",
  legend = series.length > 1,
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
  labels?: Partial<ScatterChartCardLabels>
  className?: string
  /** Size of the chart; defaults to a 16rem high, full-width area. */
  chartClassName?: string
}) {
  const labels = { ...SCATTER_CHART_CARD_LABELS, ...custom }
  const formatX =
    formatXProp ?? ((value: number) => value.toLocaleString(locale))
  const formatY =
    formatYProp ?? ((value: number) => value.toLocaleString(locale))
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
  return (
    <Card data-slot="scatter-chart-card" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        {count === 0 ? (
          <div
            className={cn(
              "flex h-64 w-full items-center justify-center text-sm text-muted-foreground",
              chartClassName
            )}
          >
            {labels.empty}
          </div>
        ) : (
          <div role="img" aria-label={summary}>
            <ChartContainer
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
                          <span className="text-muted-foreground">
                            {xLabel}
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatX(point.x)}
                          </span>
                        </span>
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">
                            {yLabel}
                          </span>
                          <span className="font-mono tabular-nums">
                            {formatY(point.y)}
                          </span>
                        </span>
                      </div>
                    )
                  }}
                />
                {legend && (
                  <ChartLegend
                    content={<ChartLegendContent nameKey="value" />}
                  />
                )}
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
          </div>
        )}
      </CardContent>
      {footer && (
        <CardFooter className="text-sm text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
