"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import {
  compactNumber,
  fill,
  niceTicks,
  numberFormat,
  percentFormat,
  quantile,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** A bin of a histogram: `[from, to)` and how many values fell into it. */
export interface HistogramBin {
  from: number
  to: number
  count: number
  /** Share of all values, 0…1. */
  share: number
  /** Share of values up to the end of this bin. */
  cumulative: number
}

/** The texts of the histogram. */
export interface HistogramLabels extends Partial<ChartCardLabels> {
  count: string
  share: string
  cumulative: string
  range: string
  mean: string
  median: string
  /** Bin label: `{from}`, `{to}`. */
  bin: string
  /** Accessible summary: `{title}`, `{count}`, `{bins}`, `{median}`, `{mean}`, `{mode}`. */
  summary: string
  bins: string
}

export const HISTOGRAM_LABELS: HistogramLabels = {
  count: "Count",
  share: "Share",
  cumulative: "Cumulative",
  range: "Range",
  mean: "Mean",
  median: "Median",
  bin: "{from}–{to}",
  summary:
    "{title}: {count} values in {bins} bins, median {median}, mean {mean}, most common {mode}",
  bins: "Bins",
}

/**
 * Bins numbers into equal-width bins: `width` as a bin size, `bins` as an exact count over the
 * range, or by default Sturges' rule on "nice" boundaries.
 */
export function binValues(
  values: number[],
  { bins, width }: { bins?: number; width?: number } = {}
): HistogramBin[] {
  if (values.length === 0) return []
  const min = Math.min(...values)
  const max = Math.max(...values)
  // An explicit bin count splits [min, max] exactly; otherwise Sturges' rule on nice bounds.
  const nice = niceTicks(min, max, Math.ceil(Math.log2(values.length) + 1))
  const step = width ?? (bins ? (max - min || 1) / bins : nice.step)
  const lo = width || !bins ? Math.floor(min / step) * step : min
  const n =
    bins && !width ? bins : Math.max(1, Math.floor((max - lo) / step) + 1)
  const out = Array.from({ length: n }, (_, i) => ({
    from: +(lo + i * step).toFixed(10),
    to: +(lo + (i + 1) * step).toFixed(10),
    count: 0,
    share: 0,
    cumulative: 0,
  }))
  for (const v of values)
    out[Math.min(out.length - 1, Math.floor((v - lo) / step))].count++
  let run = 0
  for (const b of out) {
    b.share = b.count / values.length
    run += b.count
    b.cumulative = run / values.length
  }
  return out
}

/**
 * A histogram: the distribution of one measure in equal-width bins (order values, response
 * times, session lengths). Touching columns in one hue, mean and median as labelled reference
 * lines, an optional bin-count control and `highlight` for a range (e.g. over the SLO) in the
 * second hue. `y="share"` shows percentages instead of counts. The table lists every bin.
 */
export function Histogram({
  title,
  description,
  action,
  footer,
  values,
  bins: binsProp,
  width,
  binChoices,
  y = "count",
  showMean = true,
  showMedian = true,
  highlight,
  highlightLabel,
  locale = "en-US",
  formatValue,
  height = 256,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  values: number[]
  /** Number of bins; Sturges' rule by default. */
  bins?: number
  /** A fixed bin width (wins over `bins`). */
  width?: number
  /** Offer these bin counts as a control in the header. */
  binChoices?: number[]
  y?: "count" | "share"
  showMean?: boolean
  showMedian?: boolean
  /** Bins whose start is in `[from, to)` use the second hue. */
  highlight?: { from: number; to: number }
  /** Legend text of the highlighted range. */
  highlightLabel?: string
  locale?: string
  /** Formats the measure (bin edges, mean, median). */
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<HistogramLabels>
  className?: string
}) {
  const labels = { ...HISTOGRAM_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const count = compactNumber(locale)
  const percent = percentFormat(locale, 1)
  const [binState, setBinState] = React.useState(binsProp)
  const bins = binValues(values, { bins: binState, width })
  const sorted = [...values].sort((a, b) => a - b)
  const median = quantile(sorted, 0.5)
  const mean = values.reduce((s, v) => s + v, 0) / (values.length || 1)
  const mode = bins.reduce<HistogramBin | undefined>(
    (best, b) => (b.count > (best?.count ?? -1) ? b : best),
    undefined
  )
  const binLabel = (b: HistogramBin) =>
    fill(labels.bin, { from: format(b.from), to: format(b.to) })
  const rows = bins.map((b) => ({
    ...b,
    label: binLabel(b),
    mid: (b.from + b.to) / 2,
  }))
  const config = {
    [y]: {
      label: y === "count" ? labels.count : labels.share,
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig
  const summary = fill(labels.summary, {
    title,
    count: number.format(values.length),
    bins: bins.length,
    median: format(median),
    mean: format(mean),
    mode: mode ? binLabel(mode) : "",
  })
  const lo = bins[0]?.from ?? 0
  const step = bins.length ? bins[0].to - bins[0].from : 1
  // Reference lines on the categorical axis: the index position of a value.
  const at = (v: number) =>
    rows[Math.min(rows.length - 1, Math.max(0, Math.floor((v - lo) / step)))]
      ?.label
  const control = binChoices?.length ? (
    <div
      role="group"
      aria-label={labels.bins}
      className="flex items-center gap-0.5 rounded-md border p-0.5 text-xs"
    >
      {binChoices.map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={binState === n}
          onClick={() => setBinState(n)}
          className={cn(
            "rounded-sm px-1.5 py-0.5 text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
            binState === n && "bg-muted text-foreground"
          )}
        >
          {n}
        </button>
      ))}
    </div>
  ) : null
  return (
    <ChartCard
      title={title}
      description={description}
      action={
        control || action ? (
          <>
            {control}
            {action}
          </>
        ) : undefined
      }
      footer={footer}
      summary={summary}
      bare={bare}
      labels={labels}
      className={className}
      empty={values.length === 0}
      legend={
        highlight || showMean || showMedian ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {highlight && (
              <li className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="size-2.5 rounded-[2px] bg-[var(--chart-2)]"
                />
                {highlightLabel}
              </li>
            )}
            {showMedian && (
              <li className="inline-flex items-center gap-1.5">
                <span aria-hidden className="h-3 w-0.5 bg-foreground" />
                {labels.median} {format(median)}
              </li>
            )}
            {showMean && (
              <li className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="h-3 w-0 border-l-2 border-dashed border-foreground"
                />
                {labels.mean} {format(mean)}
              </li>
            )}
          </ul>
        ) : undefined
      }
      table={{
        columns: [
          { key: "label", label: labels.range },
          {
            key: "count",
            label: labels.count,
            numeric: true,
            format: (v) => number.format(Number(v)),
          },
          {
            key: "share",
            label: labels.share,
            numeric: true,
            format: (v) => percent(Number(v)),
          },
          {
            key: "cumulative",
            label: labels.cumulative,
            numeric: true,
            format: (v) => percent(Number(v)),
          },
        ],
        rows,
      }}
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <BarChart
          data={rows}
          margin={{ left: 0, right: 8, top: 8 }}
          barCategoryGap={1}
        >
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
            width={44}
            tickFormatter={(v: number) =>
              y === "share" ? percent(v) : count(v)
            }
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={
              <ChartTooltipContent
                hideIndicator
                formatter={(_, __, item) => {
                  const b = item.payload as HistogramBin
                  return (
                    <span className="flex w-full flex-col gap-0.5">
                      <span className="flex justify-between gap-4">
                        <span className="text-muted-foreground">
                          {labels.count}
                        </span>
                        <span className="font-mono font-medium tabular-nums">
                          {number.format(b.count)}
                        </span>
                      </span>
                      <span className="flex justify-between gap-4">
                        <span className="text-muted-foreground">
                          {labels.share}
                        </span>
                        <span className="font-mono tabular-nums">
                          {percent(b.share)}
                        </span>
                      </span>
                    </span>
                  )
                }}
              />
            }
          />
          <Bar dataKey={y} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {rows.map((b) => (
              <Cell
                key={b.from}
                fill={
                  highlight && b.from >= highlight.from && b.from < highlight.to
                    ? "var(--chart-2)"
                    : "var(--chart-1)"
                }
              />
            ))}
          </Bar>
          {showMedian && (
            <ReferenceLine
              x={at(median)}
              stroke="var(--foreground)"
              strokeWidth={1.5}
            />
          )}
          {showMean && (
            <ReferenceLine
              x={at(mean)}
              stroke="var(--foreground)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}
