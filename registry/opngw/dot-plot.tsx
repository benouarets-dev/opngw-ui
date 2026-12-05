"use client"

import * as React from "react"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
  TipRow,
  useChartTip,
} from "@/components/opngw/chart-card"
import {
  type ChartSeries,
  fill,
  niceTicks,
  numberFormat,
  withColors,
} from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** A row of a dot plot: its values by series key (`value` for one series, `before` for dumbbells). */
export interface DotPlotRow {
  key: string
  label: string
  [series: string]: string | number | null | undefined
}

/** The texts of the dot plot. */
export interface DotPlotLabels extends Partial<ChartCardLabels> {
  item: string
  value: string
  before: string
  after: string
  /** Accessible summary: `{title}`, `{rows}`. */
  summary: string
}

export const DOT_PLOT_LABELS: DotPlotLabels = {
  item: "Item",
  value: "Value",
  before: "Before",
  after: "After",
  summary: "{title}: {rows}",
}

/**
 * Dots on a shared scale, one row per item: `variant="dot"` (a dot per series, up to five,
 * for comparing values without the visual weight of bars), `"lollipop"` (a thin stem from the
 * baseline to the dot: a lighter bar chart for many categories) or `"dumbbell"` (the change from
 * `before` to `value` along a connecting line). Rows keep their order; hover or focus a row for
 * its values. Dots are ≥8px with a 2px surface ring where they overlap.
 */
export function DotPlot({
  title,
  description,
  action,
  footer,
  rows,
  variant = "dot",
  series: seriesProp,
  domain,
  locale = "en-US",
  formatValue,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  rows: DotPlotRow[]
  variant?: "dot" | "lollipop" | "dumbbell"
  /** Series of the dot variant; one `value` series by default. */
  series?: ChartSeries[]
  /** Fixed scale; nice bounds around the values by default (from 0 for lollipops). */
  domain?: [number, number]
  locale?: string
  formatValue?: (value: number) => string
  bare?: boolean
  labels?: Partial<DotPlotLabels>
  className?: string
}) {
  const labels = { ...DOT_PLOT_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const { host, show, hide, tip } = useChartTip()
  const series = withColors(
    variant === "dumbbell"
      ? [
          {
            key: "before",
            label: labels.before,
            color: "var(--muted-foreground)",
          },
          { key: "value", label: labels.after },
        ]
      : (seriesProp ?? [{ key: "value", label: labels.value }])
  ) as (ChartSeries & { color: string })[]
  const values = rows.flatMap((r) =>
    series
      .map((s) => r[s.key])
      .filter((v): v is number => typeof v === "number")
  )
  const nice = niceTicks(
    variant === "lollipop" ? Math.min(0, ...values) : Math.min(...values),
    Math.max(...values),
    4
  )
  const [lo, hi] = domain ?? [nice.min, nice.max]
  const ticks = domain
    ? niceTicks(lo, hi, 4).ticks.filter((t) => t >= lo && t <= hi)
    : nice.ticks
  const pos = (v: number) => `${((v - lo) / (hi - lo || 1)) * 100}%`
  const rowText = (r: DotPlotRow) =>
    `${r.label} ${series
      .map((s) =>
        typeof r[s.key] === "number"
          ? `${s.label} ${format(r[s.key] as number)}`
          : ""
      )
      .filter(Boolean)
      .join(", ")}`
  const summary = fill(labels.summary, {
    title,
    rows: rows.map(rowText).join("; "),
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
      empty={rows.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.item },
          ...series.map((s) => ({
            key: s.key,
            label: s.label,
            numeric: true,
            format: (v: unknown) => (typeof v === "number" ? format(v) : "–"),
          })),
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
              marker: "dot",
            }))}
            labels={labels}
          />
        ) : undefined
      }
    >
      <div ref={host} className="relative" onPointerLeave={hide}>
        <div className="grid grid-cols-[minmax(6rem,9rem)_1fr] gap-x-3 text-sm">
          {rows.map((r) => {
            const pts = series
              .map((s) => ({ s, v: r[s.key] }))
              .filter(
                (p): p is { s: (typeof series)[number]; v: number } =>
                  typeof p.v === "number"
              )
            const content = (
              <div className="flex flex-col gap-1">
                <div className="font-medium">{r.label}</div>
                {pts.map((p) => (
                  <TipRow
                    key={p.s.key}
                    color={p.s.color}
                    label={p.s.label}
                    value={format(p.v)}
                  />
                ))}
              </div>
            )
            const vs = pts.map((p) => p.v)
            return (
              <React.Fragment key={r.key}>
                <div className="truncate py-1.5 text-muted-foreground">
                  {r.label}
                </div>
                <div
                  tabIndex={0}
                  role="img"
                  aria-label={rowText(r)}
                  onPointerMove={(e) => show(e, content)}
                  onFocus={(e) => show(e, content)}
                  onBlur={hide}
                  className="relative my-1 h-6 rounded-sm outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {ticks.map((t) => (
                    <span
                      key={t}
                      aria-hidden
                      className="absolute inset-y-0 w-px bg-border/60"
                      style={{ left: pos(t) }}
                    />
                  ))}
                  {variant === "lollipop" && pts[0] && (
                    <span
                      aria-hidden
                      className="absolute top-1/2 h-0.5 -translate-y-1/2"
                      style={{
                        left: pos(
                          Math.min(0, pts[0].v) < lo
                            ? lo
                            : Math.min(0, pts[0].v)
                        ),
                        width: `calc(${pos(pts[0].v)} - ${pos(Math.max(lo, Math.min(0, pts[0].v)))})`,
                        background: pts[0].s.color,
                      }}
                    />
                  )}
                  {variant === "dumbbell" && vs.length === 2 && (
                    <span
                      aria-hidden
                      className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-muted-foreground/50"
                      style={{
                        left: pos(Math.min(...vs)),
                        width: `calc(${pos(Math.max(...vs))} - ${pos(Math.min(...vs))})`,
                      }}
                    />
                  )}
                  {pts.map((p) => (
                    <span
                      key={p.s.key}
                      aria-hidden
                      className={cn(
                        "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
                      )}
                      style={{ left: pos(p.v), background: p.s.color }}
                    />
                  ))}
                </div>
              </React.Fragment>
            )
          })}
          <div />
          <div
            aria-hidden
            className="relative h-5 text-xs text-muted-foreground tabular-nums"
          >
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute -translate-x-1/2"
                style={{ left: pos(t) }}
              >
                {format(t)}
              </span>
            ))}
          </div>
        </div>
        {tip}
      </div>
    </ChartCard>
  )
}
