"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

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
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** One point in time with its percentiles (`null` for a gap). */
export interface LatencyPoint {
  /** The x value, formatted by `formatX` or shown as is. */
  at: string | number
  p50: number | null
  p95: number | null
  p99: number | null
}

/** The texts of a latency chart. */
export interface LatencyChartLabels {
  p50: string
  p95: string
  p99: string
  /** Label of the objective line. */
  slo: string
  empty: string
  /** Accessible summary: `{title}`, `{p50}`, `{p95}`, `{p99}` (the latest values). */
  summary: string
}

export const LATENCY_CHART_LABELS: LatencyChartLabels = {
  p50: "p50",
  p95: "p95",
  p99: "p99",
  slo: "Objective",
  empty: "No data",
  summary: "{title}, latest: p50 {p50}, p95 {p95}, p99 {p99}",
}

const KEYS = ["p50", "p95", "p99"] as const

/** Props recharts passes to a custom axis tick. */
interface TickProps {
  x?: number | string
  y?: number | string
  index?: number
  visibleTicksCount?: number
  payload?: { value: string | number }
}

/** An x-axis label; the last one is anchored at its end, so it is never clipped. */
function EdgeTick({
  x,
  y,
  index = 0,
  visibleTicksCount = 1,
  payload,
  format,
}: TickProps & { format?: (value: string | number) => string }) {
  const value = payload?.value ?? ""
  const last = visibleTicksCount > 1 && index === visibleTicksCount - 1
  return (
    <text
      x={x}
      y={y}
      dy="0.71em"
      textAnchor={last ? "end" : "middle"}
      fill="currentColor"
    >
      {format ? format(value) : String(value)}
    </text>
  )
}

/**
 * A card with latency percentiles over time: p50, p95 and p99 as three lines on one axis in the first
 * three chart colours, an optional dashed objective line (SLO), and a tooltip with all three
 * per point. The y values are formatted by `formatValue` (milliseconds by default).
 */
export function LatencyChart({
  title,
  description,
  action,
  footer,
  data,
  slo,
  formatValue = (value) => `${Math.round(value).toLocaleString("en")} ms`,
  formatX,
  colors = {
    p50: "var(--chart-1)",
    p95: "var(--chart-2)",
    p99: "var(--chart-3)",
  },
  labels: custom,
  className,
  chartClassName,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  /** Oldest first. */
  data: LatencyPoint[]
  /** The latency objective, drawn as a dashed line. */
  slo?: number
  formatValue?: (value: number) => string
  formatX?: (value: string | number) => string
  colors?: Record<(typeof KEYS)[number], string>
  labels?: Partial<LatencyChartLabels>
  className?: string
  /** Size of the chart; defaults to a 16rem high, full-width area. */
  chartClassName?: string
}) {
  const labels = { ...LATENCY_CHART_LABELS, ...custom }
  const config = Object.fromEntries(
    KEYS.map((k) => [k, { label: labels[k], color: colors[k] }])
  ) satisfies ChartConfig
  const latest = (k: (typeof KEYS)[number]) => {
    const v = data.findLast((p) => p[k] !== null)?.[k]
    return v === undefined || v === null ? "–" : formatValue(v)
  }
  const summary = labels.summary
    .replace("{title}", title)
    .replace("{p50}", latest("p50"))
    .replace("{p95}", latest("p95"))
    .replace("{p99}", latest("p99"))
  return (
    <Card data-slot="latency-chart" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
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
              <LineChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="at"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={48}
                  tickMargin={8}
                  tick={(props: TickProps) => (
                    <EdgeTick {...props} format={formatX} />
                  )}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={64}
                  tickFormatter={(v: number) => formatValue(v)}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, payload) => {
                        const x = payload?.[0]?.payload?.at
                        return x === undefined ? "" : formatX ? formatX(x) : x
                      }}
                      formatter={(value, name) => (
                        <span className="flex w-full items-center gap-2">
                          <span
                            aria-hidden
                            className="h-0.5 w-3 shrink-0 rounded-full"
                            style={{
                              background: `var(--color-${String(name)})`,
                            }}
                          />
                          <span className="text-muted-foreground">
                            {labels[name as (typeof KEYS)[number]] ?? name}
                          </span>
                          <span className="ml-auto font-mono font-medium tabular-nums">
                            {formatValue(Number(value))}
                          </span>
                        </span>
                      )}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                {slo !== undefined && (
                  <ReferenceLine
                    y={slo}
                    stroke="var(--destructive)"
                    strokeDasharray="4 4"
                    strokeWidth={1}
                    label={{
                      value: `${labels.slo} ${formatValue(slo)}`,
                      position: "insideTopRight",
                      fill: "var(--muted-foreground)",
                      fontSize: 11,
                    }}
                  />
                )}
                {KEYS.map((k) => (
                  <Line
                    key={k}
                    dataKey={k}
                    type="monotone"
                    stroke={`var(--color-${k})`}
                    strokeWidth={k === "p99" ? 2 : 1.5}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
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
