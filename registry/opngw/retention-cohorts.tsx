"use client"

import * as React from "react"

import { fillLabel } from "@/components/opngw/analytics-format"
import { cn } from "@/lib/utils"

/** One cohort: the visitors whose first visit fell into the period starting at `start`. */
export interface RetentionCohort {
  /** Start of the period, epoch milliseconds. */
  start: number
  /** Visitors in the cohort (period 0). */
  size: number
  /** Returning visitors per later period: `retained[0]` is period 1. Shorter for young cohorts. */
  retained: number[]
}

export type RetentionPeriod = "week" | "month"

/** The texts of the retention table. */
export interface RetentionCohortsLabels {
  title: string
  cohort: string
  visitors: string
  week: string
  month: string
  /** Column header: `{n}`. */
  weekN: string
  monthN: string
  average: string
  percent: string
  count: string
  period: string
  show: string
  /** Cell title: `{retained}` of `{size}`, `{share}`. */
  cell: string
  empty: string
}

export const RETENTION_COHORTS_LABELS: RetentionCohortsLabels = {
  title: "Retention",
  cohort: "Cohort",
  visitors: "Visitors",
  week: "Weekly",
  month: "Monthly",
  weekN: "W{n}",
  monthN: "M{n}",
  average: "Average",
  percent: "%",
  count: "#",
  period: "Cohort period",
  show: "Show",
  cell: "{retained} of {size} returned ({share})",
  empty: "Not enough data for cohorts yet",
}

/**
 * Background of a retention share against the best one shown: the theme's first chart colour on
 * the muted surface, at most 64 %, so the foreground text stays readable in light and dark.
 */
const heat = (share: number, max: number) =>
  `color-mix(in oklch, var(--chart-1) ${Math.round(6 + Math.min(1, max > 0 ? share / max : 0) * 58)}%, var(--muted))`

/**
 * A cohort retention table: one row per weekly or monthly cohort of first-time visitors, one
 * column per later period, each cell the share (or number) who came back, coloured as a heatmap
 * of the theme's first chart colour; an average row on top. Visitors are counted by an anonymous
 * identifier only. Prop-driven; `onPeriodChange` asks the parent for the other grouping.
 */
export function RetentionCohorts({
  cohorts,
  period = "week",
  onPeriodChange,
  periods = 8,
  defaultMode = "percent",
  locale = "en-US",
  timeZone,
  labels: custom,
  className,
}: {
  /** Oldest first. */
  cohorts: RetentionCohort[]
  period?: RetentionPeriod
  onPeriodChange?: (period: RetentionPeriod) => void
  /** Later periods shown as columns. */
  periods?: number
  defaultMode?: "percent" | "count"
  locale?: string
  timeZone?: string
  labels?: Partial<RetentionCohortsLabels>
  className?: string
}) {
  const labels = { ...RETENTION_COHORTS_LABELS, ...custom }
  const [mode, setMode] = React.useState(defaultMode)
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const date = new Intl.DateTimeFormat(
    locale,
    period === "week"
      ? { month: "short", day: "numeric", timeZone }
      : { month: "short", year: "numeric", timeZone }
  )
  const columns = Array.from({ length: periods }, (_, i) => i + 1)
  const average = columns.map((n) => {
    const rows = cohorts.filter((c) => c.retained.length >= n && c.size > 0)
    const size = rows.reduce((s, c) => s + c.size, 0)
    const kept = rows.reduce((s, c) => s + c.retained[n - 1], 0)
    return size ? { share: kept / size, kept, size } : undefined
  })
  const totalSize = cohorts.reduce((s, c) => s + c.size, 0)
  // The scale runs up to the best retention shown, so weak retention still has contrast.
  const best = Math.max(
    0,
    ...cohorts.flatMap((c) =>
      c.retained.slice(0, periods).map((k) => (c.size ? k / c.size : 0))
    )
  )
  const segmented = (
    value: string,
    options: { value: string; label: string }[],
    onChange: (v: string) => void,
    label: string
  ) => (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center gap-0.5 rounded-lg bg-muted p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-6 min-w-7 rounded-md px-2 text-xs font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
            o.value === value
              ? "bg-background text-foreground shadow-xs ring-1 ring-foreground/10"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
  const cell = (kept: number, size: number, key: React.Key) => {
    const share = size ? kept / size : 0
    return (
      <td
        key={key}
        title={fillLabel(labels.cell, {
          retained: number.format(kept),
          size: number.format(size),
          share: percent.format(share),
        })}
        className="h-8 min-w-14 rounded-sm px-1.5 text-center text-xs tabular-nums"
        style={{ background: heat(share, best) }}
      >
        {mode === "percent" ? percent.format(share) : number.format(kept)}
      </td>
    )
  }
  return (
    <div
      data-slot="retention-cohorts"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="mr-auto text-sm font-medium">{labels.title}</h3>
        {onPeriodChange &&
          segmented(
            period,
            [
              { value: "week", label: labels.week },
              { value: "month", label: labels.month },
            ],
            (v) => onPeriodChange(v as RetentionPeriod),
            labels.period
          )}
        {segmented(
          mode,
          [
            { value: "percent", label: labels.percent },
            { value: "count", label: labels.count },
          ],
          (v) => setMode(v as "percent" | "count"),
          labels.show
        )}
      </div>
      {cohorts.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0.5 text-sm">
            <caption className="sr-only">{labels.title}</caption>
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th scope="col" className="pr-2 text-left font-normal">
                  {labels.cohort}
                </th>
                <th scope="col" className="pr-2 text-right font-normal">
                  {labels.visitors}
                </th>
                {columns.map((n) => (
                  <th scope="col" key={n} className="font-normal">
                    {fillLabel(
                      period === "week" ? labels.weekN : labels.monthN,
                      {
                        n,
                      }
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="font-medium">
                <th
                  scope="row"
                  className="pr-2 text-left text-xs font-medium whitespace-nowrap"
                >
                  {labels.average}
                </th>
                <td className="pr-2 text-right text-xs tabular-nums">
                  {number.format(totalSize)}
                </td>
                {average.map((a, i) =>
                  a ? cell(a.kept, a.size, i) : <td key={i} />
                )}
              </tr>
              {cohorts.map((c) => (
                <tr key={c.start}>
                  <th
                    scope="row"
                    className="pr-2 text-left text-xs font-normal whitespace-nowrap text-muted-foreground"
                  >
                    {date.format(c.start)}
                  </th>
                  <td className="pr-2 text-right text-xs tabular-nums">
                    {number.format(c.size)}
                  </td>
                  {columns.map((n) =>
                    n <= c.retained.length ? (
                      cell(c.retained[n - 1], c.size, n)
                    ) : (
                      <td key={n} />
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
