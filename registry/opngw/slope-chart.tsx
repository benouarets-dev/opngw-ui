"use client"

import * as React from "react"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  DIVERGING,
  fill,
  numberFormat,
  OTHER_COLOR,
  seriesColor,
} from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** One line of a slope chart: a value before and after. */
export interface SlopeItem {
  key: string
  label: string
  before: number
  after: number
}

/** The texts of the slope chart. */
export interface SlopeChartLabels extends Partial<ChartCardLabels> {
  item: string
  change: string
  up: string
  down: string
  /** Line text: `{label}`, `{before}`, `{after}`, `{change}`. */
  line: string
  /** Accessible summary: `{title}`, `{from}`, `{to}`, `{lines}`. */
  summary: string
}

export const SLOPE_CHART_LABELS: SlopeChartLabels = {
  item: "Item",
  change: "Change",
  up: "Increased",
  down: "Decreased",
  line: "{label}: {before} → {after} ({change})",
  summary: "{title}, {from} to {to}: {lines}",
}

/** The drawing's width before the card is measured. */
const INITIAL_W = 640
/** Below this the drawing scales down instead of squeezing the labels. */
const MIN_W = 420
const PAD = 12

/**
 * A slope chart: how each item moved between two points in time (this vs. last quarter, before
 * vs. after a release), one line per item between two axes, labels and values on both ends.
 * `color="direction"` colours rising and falling lines in the two diverging hues (with a
 * legend), `"series"` gives each item its palette colour (≤ 5), `"highlight"` greys all but
 * `highlighted`. Hovering a line or its label lights it up; labels are nudged apart so they do
 * not overlap.
 */
export function SlopeChart({
  title,
  description,
  action,
  footer,
  items,
  fromLabel,
  toLabel,
  color = "direction",
  highlighted,
  locale = "en-US",
  formatValue,
  height = 280,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  items: SlopeItem[]
  /** Name of the left axis, e.g. "Q3". */
  fromLabel: string
  /** Name of the right axis, e.g. "Q4". */
  toLabel: string
  color?: "direction" | "series" | "highlight"
  /** Keys emphasised in `highlight` mode. */
  highlighted?: string[]
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<SlopeChartLabels>
  className?: string
}) {
  const labels = { ...SLOPE_CHART_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const [hover, setHover] = React.useState<string | null>(null)
  const all = items.flatMap((i) => [i.before, i.after])
  const lo = Math.min(...all)
  const hi = Math.max(...all)
  const y = (v: number) =>
    PAD + (height - 2 * PAD) * (1 - (v - lo) / (hi - lo || 1))
  const [measured, setMeasured] = React.useState(INITIAL_W)
  // Lay out in real pixels so the text stays at its size in narrow cards.
  const measure = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) =>
      setMeasured(Math.round(entry.contentRect.width))
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const W = Math.max(MIN_W, measured || INITIAL_W)
  const side = Math.min(200, Math.round(W * 0.36))
  const left = side
  const right = W - side
  const change = (it: SlopeItem) => {
    const d = it.after - it.before
    return `${d > 0 ? "+" : d < 0 ? "−" : "±"}${format(Math.abs(d))}`
  }
  const colorOf = (it: SlopeItem, i: number) =>
    color === "series"
      ? seriesColor(i)
      : color === "highlight"
        ? highlighted?.includes(it.key)
          ? "var(--chart-1)"
          : OTHER_COLOR
        : it.after >= it.before
          ? DIVERGING.positive
          : DIVERGING.negative
  // Nudge label positions apart (min 14 units) on each side.
  const spread = (values: number[]) => {
    const order = values
      .map((v, i) => ({ v: y(v), i }))
      .sort((a, b) => a.v - b.v)
    for (let k = 1; k < order.length; k++)
      if (order[k].v - order[k - 1].v < 14) order[k].v = order[k - 1].v + 14
    const out: number[] = []
    for (const o of order) out[o.i] = o.v
    return out
  }
  const ly = spread(items.map((i) => i.before))
  const ry = spread(items.map((i) => i.after))
  const summary = fill(labels.summary, {
    title,
    from: fromLabel,
    to: toLabel,
    lines: items
      .map((it) =>
        fill(labels.line, {
          label: it.label,
          before: format(it.before),
          after: format(it.after),
          change: change(it),
        })
      )
      .join("; "),
  })
  const extra = Math.max(0, ...ly, ...ry) - height + PAD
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
      empty={items.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.item },
          {
            key: "before",
            label: fromLabel,
            numeric: true,
            format: (v) => format(Number(v)),
          },
          {
            key: "after",
            label: toLabel,
            numeric: true,
            format: (v) => format(Number(v)),
          },
          { key: "change", label: labels.change, numeric: true },
        ],
        rows: items.map((it) => ({ ...it, change: change(it) })),
      }}
      legend={
        color === "direction" ? (
          <ChartLegend
            items={[
              {
                key: "up",
                label: labels.up,
                color: DIVERGING.positive,
                marker: "line",
              },
              {
                key: "down",
                label: labels.down,
                color: DIVERGING.negative,
                marker: "line",
              },
            ]}
            labels={labels}
          />
        ) : color === "series" ? (
          <ChartLegend
            items={items.map((it, i) => ({
              key: it.key,
              label: it.label,
              color: seriesColor(i),
              marker: "line",
            }))}
            labels={labels}
          />
        ) : undefined
      }
    >
      <div ref={measure}>
        <svg
          viewBox={`0 0 ${W} ${height + 28 + Math.max(0, extra)}`}
          className="h-auto w-full overflow-visible text-xs"
          onPointerLeave={() => setHover(null)}
        >
          <g transform="translate(0 24)">
            <text
              x={left}
              y={-12}
              textAnchor="middle"
              className="fill-muted-foreground font-medium"
            >
              {fromLabel}
            </text>
            <text
              x={right}
              y={-12}
              textAnchor="middle"
              className="fill-muted-foreground font-medium"
            >
              {toLabel}
            </text>
            <line
              x1={left}
              x2={left}
              y1={0}
              y2={height}
              className="stroke-border"
            />
            <line
              x1={right}
              x2={right}
              y1={0}
              y2={height}
              className="stroke-border"
            />
            {items.map((it, i) => {
              const c = colorOf(it, i)
              const dim = hover !== null && hover !== it.key
              const text = fill(labels.line, {
                label: it.label,
                before: format(it.before),
                after: format(it.after),
                change: change(it),
              })
              return (
                <g
                  key={it.key}
                  tabIndex={0}
                  role="img"
                  aria-label={text}
                  onPointerEnter={() => setHover(it.key)}
                  onFocus={() => setHover(it.key)}
                  onBlur={() => setHover(null)}
                  className={cn(
                    "transition-opacity outline-none",
                    dim && "opacity-25"
                  )}
                >
                  <title>{text}</title>
                  <line
                    x1={left}
                    x2={right}
                    y1={y(it.before)}
                    y2={y(it.after)}
                    stroke="transparent"
                    strokeWidth={12}
                  />
                  <line
                    x1={left}
                    x2={right}
                    y1={y(it.before)}
                    y2={y(it.after)}
                    stroke={c}
                    strokeWidth={hover === it.key ? 3 : 2}
                  />
                  <circle
                    cx={left}
                    cy={y(it.before)}
                    r={4}
                    fill={c}
                    stroke="var(--card)"
                    strokeWidth={2}
                  />
                  <circle
                    cx={right}
                    cy={y(it.after)}
                    r={4}
                    fill={c}
                    stroke="var(--card)"
                    strokeWidth={2}
                  />
                  <text
                    x={left - 10}
                    y={ly[i]}
                    dy="0.35em"
                    textAnchor="end"
                    className="fill-foreground"
                  >
                    {it.label}
                    <tspan className="fill-muted-foreground font-mono">
                      {" "}
                      {format(it.before)}
                    </tspan>
                  </text>
                  <text
                    x={right + 10}
                    y={ry[i]}
                    dy="0.35em"
                    className="fill-foreground"
                  >
                    <tspan className="font-mono">{format(it.after)}</tspan>
                    <tspan className="fill-muted-foreground"> {it.label}</tspan>
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>
    </ChartCard>
  )
}
