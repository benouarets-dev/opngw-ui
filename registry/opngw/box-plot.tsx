"use client"

import * as React from "react"

import {
  ChartCard,
  type ChartCardLabels,
  TipRow,
  useChartTip,
} from "@/components/opngw/chart-card"
import {
  fill,
  niceTicks,
  numberFormat,
  quantile,
  seriesColor,
} from "@/components/opngw/chart-kit"

/** A group of a box plot: raw samples, or precomputed statistics. */
export interface BoxGroup {
  key: string
  label: string
  /** Raw samples; the statistics are computed (Tukey whiskers at 1.5 × IQR). */
  values?: number[]
  /** Precomputed statistics (win over `values`). */
  stats?: BoxStats
}

/** The five-number summary of a group plus mean and outliers. */
export interface BoxStats {
  min: number
  q1: number
  median: number
  q3: number
  max: number
  mean?: number
  outliers?: number[]
  count?: number
}

/** The texts of the box plot. */
export interface BoxPlotLabels extends Partial<ChartCardLabels> {
  group: string
  min: string
  q1: string
  median: string
  q3: string
  max: string
  mean: string
  outliers: string
  count: string
  /** Per group: `{label}`, `{median}`, `{q1}`, `{q3}`, `{min}`, `{max}`, `{outliers}`. */
  item: string
  /** Accessible summary: `{title}`, `{groups}`. */
  summary: string
}

export const BOX_PLOT_LABELS: BoxPlotLabels = {
  group: "Group",
  min: "Min",
  q1: "Q1",
  median: "Median",
  q3: "Q3",
  max: "Max",
  mean: "Mean",
  outliers: "Outliers",
  count: "Count",
  item: "{label}: median {median}, middle half {q1}–{q3}, range {min}–{max}, {outliers} outliers",
  summary: "{title}: {groups}",
}

/** Tukey statistics of samples: quartiles, whiskers at 1.5 × IQR, outliers beyond. */
export function boxStats(values: number[]): BoxStats {
  const s = [...values].sort((a, b) => a - b)
  const q1 = quantile(s, 0.25)
  const q3 = quantile(s, 0.75)
  const iqr = q3 - q1
  const inside = s.filter((v) => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr)
  return {
    min: inside[0] ?? s[0],
    q1,
    median: quantile(s, 0.5),
    q3,
    max: inside.at(-1) ?? s.at(-1) ?? 0,
    mean: s.reduce((a, b) => a + b, 0) / (s.length || 1),
    outliers: s.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr),
    count: s.length,
  }
}

/**
 * Box plots: the spread of a measure per group (latency per region, order value per channel).
 * The box spans the middle half (Q1–Q3) with the median as a line, whiskers reach the furthest
 * values within 1.5 × IQR, outliers are dots; `showMean` adds a diamond. Horizontal by default
 * (group names read left-aligned), `orientation="vertical"` for columns. `colorBy="series"`
 * gives each group its palette colour (≤ 5 groups), otherwise one hue. Hover or focus a box for
 * its numbers; the table lists the five-number summary.
 */
export function BoxPlot({
  title,
  description,
  action,
  footer,
  groups,
  orientation = "horizontal",
  showMean = false,
  showOutliers = true,
  colorBy = "single",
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
  groups: BoxGroup[]
  orientation?: "horizontal" | "vertical"
  showMean?: boolean
  showOutliers?: boolean
  colorBy?: "single" | "series"
  locale?: string
  formatValue?: (value: number) => string
  bare?: boolean
  labels?: Partial<BoxPlotLabels>
  className?: string
}) {
  const labels = { ...BOX_PLOT_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const { host, show, hide, tip } = useChartTip()
  const stats = groups.map((g) => ({
    g,
    s: g.stats ?? boxStats(g.values ?? []),
  }))
  const extent = stats.flatMap(({ s }) => [
    s.min,
    s.max,
    ...(showOutliers ? (s.outliers ?? []) : []),
  ])
  const nice = niceTicks(Math.min(...extent), Math.max(...extent), 5)
  const horizontal = orientation === "horizontal"
  const [measured, setMeasured] = React.useState(640)
  // Lay out in real pixels so the labels keep their size in narrow cards (a phone).
  const measure = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) =>
      setMeasured(Math.round(entry.contentRect.width))
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const W = Math.max(320, measured || 640)
  const band = 40
  const labelW = horizontal ? 104 : 0
  const axisH = 22
  const plotLen = horizontal ? W - labelW - 32 : 240
  const H = horizontal ? groups.length * band + axisH : plotLen + axisH + 24
  const scale = (v: number) =>
    ((v - nice.min) / (nice.max - nice.min || 1)) * plotLen
  const bandW = horizontal ? band : (W - 48) / Math.max(1, groups.length)
  const text = (g: BoxGroup, s: BoxStats) =>
    fill(labels.item, {
      label: g.label,
      median: format(s.median),
      q1: format(s.q1),
      q3: format(s.q3),
      min: format(s.min),
      max: format(s.max),
      outliers: s.outliers?.length ?? 0,
    })
  const summary = fill(labels.summary, {
    title,
    groups: stats.map(({ g, s }) => text(g, s)).join("; "),
  })
  // Position along the value axis and across the band, in SVG units.
  const pt = (value: number, i: number, offset = 0) =>
    horizontal
      ? { x: labelW + scale(value), y: i * band + band / 2 + offset }
      : {
          x: 48 + i * bandW + bandW / 2 + offset,
          y: plotLen - scale(value) + 8,
        }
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
      empty={groups.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.group },
          ...(["min", "q1", "median", "q3", "max"] as const).map((k) => ({
            key: k,
            label: labels[k],
            numeric: true,
            format: (v: unknown) => format(Number(v)),
          })),
          { key: "outliers", label: labels.outliers, numeric: true },
        ],
        rows: stats.map(({ g, s }) => ({
          ...s,
          label: g.label,
          outliers: s.outliers?.length ?? 0,
        })),
      }}
    >
      <div
        ref={host}
        className="relative overflow-x-auto"
        onPointerLeave={hide}
      >
        <div ref={measure} aria-hidden className="h-0 w-full" />
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-[20rem] overflow-visible text-xs"
        >
          {nice.ticks.map((t) => {
            const a = pt(t, 0)
            return horizontal ? (
              <g key={t}>
                <line
                  x1={a.x}
                  x2={a.x}
                  y1={0}
                  y2={groups.length * band}
                  className="stroke-border"
                  strokeDasharray="2 3"
                />
                <text
                  x={a.x}
                  y={groups.length * band + 16}
                  textAnchor="middle"
                  className="fill-muted-foreground tabular-nums"
                >
                  {format(t)}
                </text>
              </g>
            ) : (
              <g key={t}>
                <line
                  x1={48}
                  x2={W}
                  y1={a.y}
                  y2={a.y}
                  className="stroke-border"
                  strokeDasharray="2 3"
                />
                <text
                  x={40}
                  y={a.y}
                  dy="0.35em"
                  textAnchor="end"
                  className="fill-muted-foreground tabular-nums"
                >
                  {format(t)}
                </text>
              </g>
            )
          })}
          {stats.map(({ g, s }, i) => {
            const color =
              colorBy === "series" ? seriesColor(i) : "var(--chart-1)"
            const half = horizontal ? 11 : Math.min(22, bandW / 3)
            const q1 = pt(s.q1, i)
            const q3 = pt(s.q3, i)
            const med = pt(s.median, i)
            const lo = pt(s.min, i)
            const hi = pt(s.max, i)
            const content = (
              <div className="flex flex-col gap-1">
                <div className="font-medium">{g.label}</div>
                <TipRow label={labels.max} value={format(s.max)} />
                <TipRow label={labels.q3} value={format(s.q3)} />
                <TipRow
                  color={color}
                  label={labels.median}
                  value={format(s.median)}
                />
                <TipRow label={labels.q1} value={format(s.q1)} />
                <TipRow label={labels.min} value={format(s.min)} />
                {showMean && s.mean !== undefined && (
                  <TipRow label={labels.mean} value={format(s.mean)} />
                )}
                {!!s.outliers?.length && (
                  <TipRow label={labels.outliers} value={s.outliers.length} />
                )}
              </div>
            )
            return (
              <g
                key={g.key}
                tabIndex={0}
                role="img"
                aria-label={text(g, s)}
                className="outline-none focus-visible:[&_rect]:stroke-ring"
                onPointerMove={(e) => show(e, content)}
                onFocus={(e) => show(e, content)}
                onBlur={hide}
              >
                {horizontal ? (
                  <>
                    <text
                      x={labelW - 10}
                      y={med.y}
                      dy="0.35em"
                      textAnchor="end"
                      className="fill-foreground"
                    >
                      {g.label}
                    </text>
                    <rect
                      x={0}
                      y={i * band}
                      width={W}
                      height={band}
                      fill="transparent"
                    />
                    <line
                      x1={lo.x}
                      x2={q1.x}
                      y1={med.y}
                      y2={med.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={q3.x}
                      x2={hi.x}
                      y1={med.y}
                      y2={med.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={lo.x}
                      x2={lo.x}
                      y1={med.y - 6}
                      y2={med.y + 6}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={hi.x}
                      x2={hi.x}
                      y1={med.y - 6}
                      y2={med.y + 6}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <rect
                      x={q1.x}
                      y={med.y - half}
                      width={Math.max(1, q3.x - q1.x)}
                      height={half * 2}
                      rx={4}
                      fill={color}
                      fillOpacity={0.28}
                      stroke={color}
                      strokeWidth={1.5}
                    />
                    <line
                      x1={med.x}
                      x2={med.x}
                      y1={med.y - half}
                      y2={med.y + half}
                      stroke="var(--foreground)"
                      strokeWidth={2}
                    />
                  </>
                ) : (
                  <>
                    <text
                      x={med.x}
                      y={plotLen + 30}
                      textAnchor="middle"
                      className="fill-foreground"
                    >
                      {g.label}
                    </text>
                    <rect
                      x={med.x - bandW / 2}
                      y={0}
                      width={bandW}
                      height={plotLen + 16}
                      fill="transparent"
                    />
                    <line
                      x1={med.x}
                      x2={med.x}
                      y1={lo.y}
                      y2={q1.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={med.x}
                      x2={med.x}
                      y1={q3.y}
                      y2={hi.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={med.x - 6}
                      x2={med.x + 6}
                      y1={lo.y}
                      y2={lo.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <line
                      x1={med.x - 6}
                      x2={med.x + 6}
                      y1={hi.y}
                      y2={hi.y}
                      className="stroke-muted-foreground"
                      strokeWidth={1.5}
                    />
                    <rect
                      x={med.x - half}
                      y={q3.y}
                      width={half * 2}
                      height={Math.max(1, q1.y - q3.y)}
                      rx={4}
                      fill={color}
                      fillOpacity={0.28}
                      stroke={color}
                      strokeWidth={1.5}
                    />
                    <line
                      x1={med.x - half}
                      x2={med.x + half}
                      y1={med.y}
                      y2={med.y}
                      stroke="var(--foreground)"
                      strokeWidth={2}
                    />
                  </>
                )}
                {showMean &&
                  s.mean !== undefined &&
                  (() => {
                    const m = pt(s.mean, i)
                    return (
                      <path
                        d={`M${m.x} ${m.y - 5}L${m.x + 5} ${m.y}L${m.x} ${m.y + 5}L${m.x - 5} ${m.y}Z`}
                        fill="var(--card)"
                        stroke="var(--foreground)"
                        strokeWidth={1.5}
                      />
                    )
                  })()}
                {showOutliers &&
                  s.outliers?.map((o, k) => {
                    const p = pt(o, i)
                    return (
                      <circle
                        key={k}
                        cx={p.x}
                        cy={p.y}
                        r={4}
                        fill={color}
                        stroke="var(--card)"
                        strokeWidth={2}
                      />
                    )
                  })}
              </g>
            )
          })}
        </svg>
        {tip}
      </div>
    </ChartCard>
  )
}
