"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import { compactNumber, DIVERGING, fill } from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

/**
 * A step of a waterfall: a change (`value` signed), or a `total` bar. A total with a `value`
 * sets the running total (the opening balance); a total without one (or `0`) shows the running
 * total at that point (subtotals, the closing balance).
 */
export interface WaterfallStep {
  key: string
  label: string
  value: number
  kind?: "delta" | "total"
}

/** The texts of the waterfall chart. */
export interface WaterfallChartLabels extends Partial<ChartCardLabels> {
  increase: string
  decrease: string
  total: string
  step: string
  change: string
  running: string
  /** Accessible summary: `{title}`, `{start}`, `{end}`, `{steps}`. */
  summary: string
}

export const WATERFALL_CHART_LABELS: WaterfallChartLabels = {
  increase: "Increase",
  decrease: "Decrease",
  total: "Total",
  step: "Step",
  change: "Change",
  running: "Running total",
  summary: "{title}: from {start} to {end}; {steps}",
}

interface Row {
  key: string
  label: string
  /** The floating bar: `[from, to]`. */
  range: [number, number]
  value: number
  running: number
  kind: "increase" | "decrease" | "total"
}

/** Steps to floating `[from, to]` bars with their running totals. */
export function waterfallRows(steps: WaterfallStep[]): Row[] {
  let running = 0
  return steps.map((s) => {
    if (s.kind === "total") {
      if (s.value) running = s.value
      return {
        key: s.key,
        label: s.label,
        range: [Math.min(0, running), Math.max(0, running)] as [number, number],
        value: running,
        running,
        kind: "total" as const,
      }
    }
    const from = running
    running += s.value
    return {
      key: s.key,
      label: s.label,
      range: [Math.min(from, running), Math.max(from, running)] as [
        number,
        number,
      ],
      value: s.value,
      running,
      kind: s.value >= 0 ? ("increase" as const) : ("decrease" as const),
    }
  })
}

/**
 * A waterfall (bridge) chart: how a starting total becomes the ending total through increases
 * and decreases (MRR movements, a P&L bridge, budget to actual). Increases float up in the
 * first diverging hue, decreases down in the second, totals stand on the baseline in neutral
 * ink; each bar carries its signed change. The table view lists the change and the running total.
 */
export function WaterfallChart({
  title,
  description,
  action,
  footer,
  steps,
  locale = "en-US",
  formatValue,
  height = 288,
  showValues = true,
  increaseColor = DIVERGING.positive,
  decreaseColor = DIVERGING.negative,
  totalColor = "var(--muted-foreground)",
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  steps: WaterfallStep[]
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  showValues?: boolean
  increaseColor?: string
  decreaseColor?: string
  totalColor?: string
  bare?: boolean
  labels?: Partial<WaterfallChartLabels>
  className?: string
}) {
  const labels = { ...WATERFALL_CHART_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const signed = (v: number) => (v > 0 ? `+${format(v)}` : format(v))
  const rows = waterfallRows(steps)
  const valueText = (r: Row) =>
    r.kind === "total" ? format(r.value) : signed(r.value)
  const longest = Math.max(0, ...rows.map((r) => valueText(r).length))
  const color = (r: Row) =>
    r.kind === "total"
      ? totalColor
      : r.kind === "increase"
        ? increaseColor
        : decreaseColor
  const config = {
    range: { label: labels.change, color: increaseColor },
  } satisfies ChartConfig
  const summary = fill(labels.summary, {
    title,
    start: format(rows[0]?.running ?? 0),
    end: format(rows.at(-1)?.running ?? 0),
    steps: rows
      .filter((r) => r.kind !== "total")
      .map((r) => `${r.label} ${signed(r.value)}`)
      .join(", "),
  })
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
      empty={steps.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.step },
          {
            key: "value",
            label: labels.change,
            numeric: true,
            format: (v) => signed(Number(v)),
          },
          {
            key: "running",
            label: labels.running,
            numeric: true,
            format: (v) => format(Number(v)),
          },
        ],
        rows: rows as unknown as Record<string, unknown>[],
      }}
      legend={
        <ChartLegend
          items={[
            { key: "inc", label: labels.increase, color: increaseColor },
            { key: "dec", label: labels.decrease, color: decreaseColor },
            { key: "tot", label: labels.total, color: totalColor },
          ]}
          labels={labels}
        />
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <BarChart
          data={rows}
          margin={{ left: 0, right: 8, top: showValues ? 34 : 12 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={4}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width="auto"
            tickFormatter={(v: number) => format(v)}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={
              <ChartTooltipContent
                hideIndicator
                formatter={(_, __, item) => {
                  const r = item.payload as Row
                  return (
                    <span className="flex w-full flex-col gap-0.5">
                      <span className="flex justify-between gap-4">
                        <span className="text-muted-foreground">
                          {r.kind === "total" ? labels.total : labels.change}
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {r.kind === "total"
                            ? format(r.value)
                            : signed(r.value)}
                        </span>
                      </span>
                      {r.kind !== "total" && (
                        <span className="flex justify-between gap-4">
                          <span className="text-muted-foreground">
                            {labels.running}
                          </span>
                          <span className="font-mono tabular-nums">
                            {format(r.running)}
                          </span>
                        </span>
                      )}
                    </span>
                  )
                }}
              />
            }
          />
          <Bar
            dataKey="range"
            radius={4}
            maxBarSize={56}
            isAnimationActive={false}
          >
            {rows.map((r) => (
              <Cell key={r.key} fill={color(r)} />
            ))}
            {showValues && (
              <LabelList
                dataKey="value"
                content={(props) => {
                  const index = Number(props.index)
                  const r = rows[index]
                  if (!r) return null
                  const x = Number(props.x)
                  const top = Number(props.y)
                  const width = Number(props.width)
                  const text = valueText(r)
                  // A bar fills 90% of its category. When the longest label is
                  // wider than that, all labels leave the bars for two
                  // alternating lanes above the plot, so neighbours never overlap.
                  const crowded = longest * 7 + 4 > width / 0.9
                  const y = crowded ? 12 + (index % 2) * 14 : top - 6
                  return (
                    <text
                      x={x + width / 2}
                      y={y}
                      textAnchor="middle"
                      className="fill-foreground text-xs tabular-nums"
                    >
                      {text}
                    </text>
                  )
                }}
              />
            )}
          </Bar>
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}
