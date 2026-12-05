"use client"

import * as React from "react"

import {
  ChartCard,
  type ChartCardLabels,
  TipRow,
  useChartTip,
} from "@/components/opngw/chart-card"
import { fill, numberFormat } from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** One KPI of a bullet chart: the value, its target and qualitative ranges. */
export interface BulletItem {
  key: string
  label: string
  /** A short unit or note under the label. */
  unit?: string
  value: number
  target: number
  /** Upper ends of the qualitative ranges (e.g. poor, satisfactory, good), ascending. */
  ranges: number[]
  /** Start of the scale; 0 by default. */
  min?: number
  /** Lower values are better (the ranges read good → poor). */
  lowerIsBetter?: boolean
}

/** The texts of the bullet chart. */
export interface BulletChartLabels extends Partial<ChartCardLabels> {
  value: string
  target: string
  /** Names of the ranges, worst first. */
  ranges: string[]
  measure: string
  /** Per item: `{label}`, `{value}`, `{target}`, `{range}`. */
  item: string
  /** Accessible summary: `{title}`, `{items}`. */
  summary: string
  /** Delta to target: `{delta}`. */
  delta: string
}

export const BULLET_CHART_LABELS: BulletChartLabels = {
  value: "Actual",
  target: "Target",
  ranges: ["Poor", "Satisfactory", "Good"],
  measure: "Measure",
  item: "{label} {value} against target {target} ({range})",
  summary: "{title}: {items}",
  delta: "{delta} vs target",
}

/** Grey steps of the qualitative ranges, darkest first (poor). */
const RANGE_SHADES = [
  "color-mix(in oklch, var(--muted-foreground) 38%, var(--muted))",
  "color-mix(in oklch, var(--muted-foreground) 22%, var(--muted))",
  "color-mix(in oklch, var(--muted-foreground) 8%, var(--muted))",
]

/**
 * Bullet charts (Stephen Few): each KPI as a thin bar of its actual value over grey qualitative
 * ranges, with a dark tick for the target, so many KPIs fit in one compact list. Horizontal rows
 * with the label on the left, `orientation="vertical"` for columns side by side, `compact`
 * without the value column. Hover or focus a row for the numbers; the table view lists them.
 */
export function BulletChart({
  title,
  description,
  action,
  footer,
  items,
  orientation = "horizontal",
  compact = false,
  color = "var(--chart-1)",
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
  items: BulletItem[]
  orientation?: "horizontal" | "vertical"
  /** Hide the value column (horizontal). */
  compact?: boolean
  color?: string
  locale?: string
  /** Formats a value of an item. */
  formatValue?: (value: number, item: BulletItem) => string
  bare?: boolean
  labels?: Partial<BulletChartLabels>
  className?: string
}) {
  const labels = { ...BULLET_CHART_LABELS, ...custom }
  const number = numberFormat(locale, { maximumFractionDigits: 2 })
  const format = formatValue ?? ((v: number) => number.format(v))
  const signed = numberFormat(locale, {
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  })
  const { host, show, hide, tip } = useChartTip()
  const rangeOf = (item: BulletItem) => {
    const i = item.ranges.findIndex((r) => item.value <= r)
    const index = i < 0 ? item.ranges.length - 1 : i
    const names = item.lowerIsBetter
      ? [...labels.ranges].reverse()
      : labels.ranges
    return names[index] ?? ""
  }
  const summary = fill(labels.summary, {
    title,
    items: items
      .map((it) =>
        fill(labels.item, {
          label: it.label,
          value: format(it.value, it),
          target: format(it.target, it),
          range: rangeOf(it),
        })
      )
      .join("; "),
  })
  const vertical = orientation === "vertical"
  const tipContent = (it: BulletItem) => (
    <div className="flex flex-col gap-1">
      <div className="font-medium">{it.label}</div>
      <TipRow color={color} label={labels.value} value={format(it.value, it)} />
      <TipRow label={labels.target} value={format(it.target, it)} />
      <div className="text-muted-foreground">{rangeOf(it)}</div>
    </div>
  )
  const bullet = (it: BulletItem) => {
    const min = it.min ?? 0
    const max = Math.max(it.ranges.at(-1) ?? 0, it.value, it.target)
    const pos = (v: number) =>
      `${((Math.max(min, Math.min(max, v)) - min) / (max - min || 1)) * 100}%`
    const shades = it.lowerIsBetter ? [...RANGE_SHADES].reverse() : RANGE_SHADES
    const side = vertical ? "bottom" : "left"
    const size = vertical ? "height" : "width"
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-[3px]",
          vertical ? "h-48 w-8" : "h-6 w-full"
        )}
        aria-hidden
      >
        {[...it.ranges].reverse().map((r, i, all) => (
          <div
            key={r}
            className={cn(
              "absolute",
              vertical ? "inset-x-0 bottom-0" : "inset-y-0 left-0"
            )}
            style={{
              [size]: pos(r),
              background: shades[all.length - 1 - i] ?? shades.at(-1),
            }}
          />
        ))}
        <div
          className={cn(
            "absolute rounded-[2px]",
            vertical ? "inset-x-2.5 bottom-0" : "inset-y-2 left-0"
          )}
          style={{ [size]: pos(it.value), background: color, [side]: 0 }}
        />
        <div
          className={cn(
            "absolute bg-foreground",
            vertical ? "inset-x-1 h-0.5" : "inset-y-1 w-0.5"
          )}
          style={{ [side]: `calc(${pos(it.target)} - 1px)` }}
        />
      </div>
    )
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
      empty={items.length === 0}
      legend={
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2 w-3 rounded-[2px]"
              style={{ background: color }}
            />
            {labels.value}
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-3 w-0.5 bg-foreground" />
            {labels.target}
          </li>
          {labels.ranges.map((name, i) => (
            <li key={name} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-[2px]"
                style={{ background: RANGE_SHADES[i] }}
              />
              {name}
            </li>
          ))}
        </ul>
      }
      table={{
        columns: [
          { key: "label", label: labels.measure },
          { key: "value", label: labels.value, numeric: true },
          { key: "target", label: labels.target, numeric: true },
          { key: "range", label: labels.ranges.join(" / ") },
        ],
        rows: items.map((it) => ({
          label: it.label,
          value: format(it.value, it),
          target: format(it.target, it),
          range: rangeOf(it),
        })),
      }}
    >
      <div ref={host} className="relative" onPointerLeave={hide}>
        <ul
          className={cn(
            vertical
              ? "flex items-end justify-around gap-4"
              : "flex flex-col gap-4"
          )}
        >
          {items.map((it) => {
            const delta = it.value - it.target
            return (
              <li
                key={it.key}
                tabIndex={0}
                onPointerMove={(e) => show(e, tipContent(it))}
                onFocus={(e) => show(e, tipContent(it))}
                onBlur={hide}
                className={cn(
                  "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  vertical
                    ? "flex flex-col items-center gap-2 text-center"
                    : cn(
                        "grid items-center gap-x-3 gap-y-1",
                        compact
                          ? "grid-cols-[8rem_1fr]"
                          : "grid-cols-[8rem_1fr_5.5rem]"
                      )
                )}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{it.label}</div>
                  {it.unit && (
                    <div className="truncate text-xs text-muted-foreground">
                      {it.unit}
                    </div>
                  )}
                </div>
                {bullet(it)}
                {(!compact || vertical) && (
                  <div
                    className={cn(
                      "flex flex-col",
                      vertical ? "items-center" : "items-end"
                    )}
                  >
                    <span className="font-mono text-sm font-medium tabular-nums">
                      {format(it.value, it)}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {fill(labels.delta, {
                        delta: signed.format(+delta.toFixed(2)),
                      })}
                    </span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {tip}
      </div>
    </ChartCard>
  )
}
