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

/** One day of a sprint; `remaining` is missing for days still to come. */
export interface BurndownPoint {
  /** The axis label, formatted ("Dec 4"). */
  day: string
  remaining?: number
  /** The total scope that day, when issues were added or removed. */
  scope?: number
}

/** The texts of the burndown chart. */
export interface BurndownChartLabels {
  remaining: string
  ideal: string
  scope: string
  today: string
  summary: string
}

export const BURNDOWN_CHART_LABELS: BurndownChartLabels = {
  remaining: "Remaining",
  ideal: "Guideline",
  scope: "Scope",
  today: "Today",
  summary: "{remaining} of {total} {unit} remaining",
}

/**
 * A sprint burndown: the remaining work per day against the straight guideline from the
 * starting total to zero, the scope when it changes, and a marker on today. Days without
 * `remaining` are still to come; the line stops at the last known day.
 */
export function BurndownChart({
  title,
  description,
  action,
  data,
  total,
  unit = "points",
  today,
  labels: custom,
  className,
  chartClassName,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  /** Every day of the sprint, first to last. */
  data: BurndownPoint[]
  /** Work at the start; defaults to the first day's `remaining`. */
  total?: number
  unit?: string
  /** The `day` label of today. */
  today?: string
  labels?: Partial<BurndownChartLabels>
  className?: string
  chartClassName?: string
}) {
  const labels = { ...BURNDOWN_CHART_LABELS, ...custom }
  const start = total ?? data[0]?.remaining ?? 0
  const last = data.length - 1
  const rows = data.map((point, i) => ({
    ...point,
    ideal: last > 0 ? Math.round(start * (1 - i / last) * 10) / 10 : start,
  }))
  const hasScope = data.some((p) => p.scope !== undefined)
  const latest = [...data].reverse().find((p) => p.remaining !== undefined)
  const config = {
    remaining: { label: labels.remaining, color: "var(--chart-1)" },
    ideal: { label: labels.ideal, color: "var(--muted-foreground)" },
    scope: { label: labels.scope, color: "var(--chart-4)" },
  } satisfies ChartConfig
  return (
    <Card data-slot="burndown-chart" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={config}
          role="img"
          aria-label={labels.summary
            .replace("{remaining}", String(latest?.remaining ?? start))
            .replace("{total}", String(start))
            .replace("{unit}", unit)}
          className={cn("aspect-auto h-64 w-full", chartClassName)}
        >
          <LineChart data={rows} margin={{ left: 0, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              minTickGap={24}
              tickMargin={8}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            {today && (
              <ReferenceLine
                x={today}
                stroke="var(--border)"
                strokeWidth={2}
                label={{
                  value: labels.today,
                  position: "insideTopRight",
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                }}
              />
            )}
            <Line
              dataKey="ideal"
              type="linear"
              stroke="var(--color-ideal)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
            {hasScope && (
              <Line
                dataKey="scope"
                type="stepAfter"
                stroke="var(--color-scope)"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            )}
            <Line
              dataKey="remaining"
              type="stepAfter"
              stroke="var(--color-remaining)"
              strokeWidth={2}
              dot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
