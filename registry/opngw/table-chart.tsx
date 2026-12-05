"use client"

import {
  AlertTriangleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  CheckCircle2Icon,
  XCircleIcon,
} from "lucide-react"
import * as React from "react"

import { fill, sequential, toCsv } from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** A row of the table chart. */
export type TableChartRow = Record<string, unknown> & { id?: string }

/** A status of conditional formatting; shown with an icon and the status colour, never colour alone. */
export type TableChartTone = "good" | "warning" | "critical"

/** How a column renders its values. */
export type TableChartKind =
  /** Plain text. */
  | "text"
  /** A number, right aligned. */
  | "number"
  /** A number with an inline bar scaled to the column's largest value. */
  | "bar"
  /** A cell shaded in one hue by the value against the column's range. */
  | "heat"
  /** A signed change with an arrow (positive / negative / unchanged). */
  | "delta"
  /** An inline sparkline of an array of numbers. */
  | "sparkline"

/** A column of the table chart. */
export interface TableChartColumn {
  key: string
  label: string
  kind?: TableChartKind
  format?: (value: number) => string
  /** Conditional formatting: a status for the value (icon + status colour). */
  tone?: (value: unknown, row: TableChartRow) => TableChartTone | undefined
  /** The colour of bars, heat and sparklines; the first palette slot by default. */
  color?: string
  /** Whether the column can be sorted (numbers and text). */
  sortable?: boolean
  /** Fixed scale of `bar` and `heat`; defaults to the column's values. */
  max?: number
  min?: number
  /** For `delta`: whether a rise is bad (errors, cost), so the arrow reads as a warning. */
  invert?: boolean
  className?: string
}

/** The texts of the table chart. */
export interface TableChartLabels {
  empty: string
  sortAscending: string
  sortDescending: string
  /** Status names, read with the icon. */
  tones: Record<TableChartTone, string>
  /** Accessible summary of a sparkline: `{min}`, `{max}`, `{last}`. */
  sparkline: string
  unchanged: string
}

export const TABLE_CHART_LABELS: TableChartLabels = {
  empty: "No rows",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  tones: { good: "Good", warning: "Warning", critical: "Critical" },
  sparkline: "min {min}, max {max}, last {last}",
  unchanged: "Unchanged",
}

const TONE_CLASS: Record<TableChartTone, string> = {
  good: "text-success",
  warning: "text-warning",
  critical: "text-destructive",
}
const TONE_ICON = {
  good: CheckCircle2Icon,
  warning: AlertTriangleIcon,
  critical: XCircleIcon,
}

/** A tiny line of numbers for a table cell (plain SVG). */
function CellSparkline({
  values,
  color,
  label,
}: {
  values: number[]
  color: string
  label: string
}) {
  const w = 96
  const h = 24
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values
    .map(
      (v, i) =>
        `${((i / Math.max(1, values.length - 1)) * (w - 4) + 2).toFixed(1)},${(
          h -
          2 -
          ((v - min) / span) * (h - 4)
        ).toFixed(1)}`
    )
    .join(" ")
  const last = points.split(" ").at(-1)?.split(",").map(Number) ?? [0, 0]
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${w} ${h}`}
      className="h-6 w-24 overflow-visible"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r={2} fill={color} />
    </svg>
  )
}

/**
 * A data table that is also a chart: columns render numbers with inline bars, heat shading,
 * signed deltas with arrows or sparklines, and conditional formatting marks cells with a status
 * icon and colour (good, warning, critical). Sortable headers; `onRowClick` makes rows
 * selectable (e.g. to cross-filter the dashboard), `selected` highlights them. The numbers stay
 * in text ink; colour only on the marks.
 */
export function TableChart({
  columns,
  rows,
  rowKey = (row, i) => String(row.id ?? i),
  sort: sortProp,
  defaultSort,
  onSortChange,
  onRowClick,
  selected,
  dimmed,
  caption,
  dense = false,
  locale = "en-US",
  labels: custom,
  className,
}: {
  columns: TableChartColumn[]
  rows: TableChartRow[]
  rowKey?: (row: TableChartRow, index: number) => string
  sort?: { key: string; direction: "asc" | "desc" }
  defaultSort?: { key: string; direction: "asc" | "desc" }
  onSortChange?: (sort: { key: string; direction: "asc" | "desc" }) => void
  onRowClick?: (row: TableChartRow) => void
  /** Keys of highlighted rows. */
  selected?: string[]
  /** Whether a row is shown faded (e.g. filtered out by another widget). */
  dimmed?: (row: TableChartRow) => boolean
  /** The table's accessible caption. */
  caption?: string
  dense?: boolean
  locale?: string
  labels?: Partial<TableChartLabels>
  className?: string
}) {
  const labels = {
    ...TABLE_CHART_LABELS,
    ...custom,
    tones: { ...TABLE_CHART_LABELS.tones, ...custom?.tones },
  }
  const [ownSort, setOwnSort] = React.useState(defaultSort)
  const sort = sortProp ?? ownSort
  const number = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 2,
  })
  const fmt = (c: TableChartColumn, v: number) =>
    c.format ? c.format(v) : number.format(v)

  const ranges = Object.fromEntries(
    columns.map((c) => {
      const nums = rows
        .map((r) => r[c.key])
        .filter((v): v is number => typeof v === "number")
      return [
        c.key,
        {
          min: c.min ?? Math.min(0, ...nums),
          max: c.max ?? Math.max(0, ...nums),
          heatMin: c.min ?? Math.min(...nums),
        },
      ]
    })
  )

  const sorted = React.useMemo(() => {
    if (!sort) return rows
    const dir = sort.direction === "asc" ? 1 : -1
    return [...rows].sort((a, b) => {
      const x = a[sort.key]
      const y = b[sort.key]
      if (typeof x === "number" && typeof y === "number") return (x - y) * dir
      return String(x ?? "").localeCompare(String(y ?? ""), locale) * dir
    })
  }, [rows, sort, locale])

  const toggleSort = (key: string) => {
    const next = {
      key,
      direction:
        sort?.key === key && sort.direction === "desc"
          ? ("asc" as const)
          : ("desc" as const),
    }
    setOwnSort(next)
    onSortChange?.(next)
  }

  const cell = (c: TableChartColumn, row: TableChartRow) => {
    const v = row[c.key]
    const tone = c.tone?.(v, row)
    const color = c.color ?? "var(--chart-1)"
    const toneMark = tone ? (
      <span
        className={cn("inline-flex items-center", TONE_CLASS[tone])}
        title={labels.tones[tone]}
      >
        {React.createElement(TONE_ICON[tone], {
          className: "size-3.5",
          "aria-hidden": true,
        })}
        <span className="sr-only">{labels.tones[tone]}</span>
      </span>
    ) : null
    switch (c.kind ?? "text") {
      case "sparkline": {
        const values = Array.isArray(v) ? (v as number[]) : []
        if (!values.length) return null
        return (
          <CellSparkline
            values={values}
            color={color}
            label={fill(labels.sparkline, {
              min: fmt(c, Math.min(...values)),
              max: fmt(c, Math.max(...values)),
              last: fmt(c, values.at(-1) ?? 0),
            })}
          />
        )
      }
      case "bar": {
        if (typeof v !== "number") return "–"
        const { max } = ranges[c.key]
        const share = max > 0 ? Math.max(0, v) / max : 0
        return (
          <span className="flex items-center justify-end gap-2">
            {toneMark}
            <span className="font-mono tabular-nums">{fmt(c, v)}</span>
            <span
              aria-hidden
              className="relative h-2 w-20 shrink-0 rounded-[2px] bg-muted"
            >
              <span
                className="absolute inset-y-0 left-0 rounded-[2px]"
                style={{ width: `${share * 100}%`, background: color }}
              />
            </span>
          </span>
        )
      }
      case "delta": {
        if (typeof v !== "number") return "–"
        const Icon = v > 0 ? ArrowUpIcon : v < 0 ? ArrowDownIcon : null
        const bad = c.invert ? v > 0 : v < 0
        return (
          <span
            className={cn(
              "inline-flex items-center justify-end gap-1 font-mono tabular-nums",
              v === 0
                ? "text-muted-foreground"
                : bad
                  ? "text-destructive"
                  : "text-success"
            )}
          >
            {Icon ? (
              <Icon className="size-3.5" aria-hidden />
            ) : (
              <span className="sr-only">{labels.unchanged}</span>
            )}
            {fmt(c, v)}
          </span>
        )
      }
      case "number":
      case "heat":
        if (typeof v !== "number") return "–"
        return (
          <span className="inline-flex items-center justify-end gap-1.5 font-mono tabular-nums">
            {toneMark}
            {fmt(c, v)}
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5">
            {toneMark}
            {v === null || v === undefined ? "–" : String(v)}
          </span>
        )
    }
  }

  const heatBg = (c: TableChartColumn, v: unknown) => {
    if (c.kind !== "heat" || typeof v !== "number") return undefined
    const { heatMin, max } = ranges[c.key]
    if (!(max > heatMin)) return undefined
    return sequential(((v - heatMin) / (max - heatMin)) * 0.55, c.color)
  }
  const numeric = (c: TableChartColumn) =>
    c.kind && c.kind !== "text" && c.kind !== "sparkline"

  return (
    <div
      data-slot="table-chart"
      className={cn("relative overflow-auto rounded-md border", className)}
    >
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-muted/50 text-xs text-muted-foreground">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={
                    active
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={cn(
                    "border-b px-3 py-2 font-medium whitespace-nowrap",
                    numeric(c) ? "text-right" : "text-left",
                    c.className
                  )}
                >
                  {c.sortable !== false && c.kind !== "sparkline" ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      title={
                        active && sort.direction === "desc"
                          ? labels.sortAscending
                          : labels.sortDescending
                      }
                      className="inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {c.label}
                      {active ? (
                        sort.direction === "asc" ? (
                          <ArrowUpIcon className="size-3" aria-hidden />
                        ) : (
                          <ArrowDownIcon className="size-3" aria-hidden />
                        )
                      ) : (
                        <ArrowUpDownIcon
                          className="size-3 opacity-40"
                          aria-hidden
                        />
                      )}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                {labels.empty}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => {
              const key = rowKey(row, i)
              const isSelected = selected?.includes(key)
              return (
                <tr
                  key={key}
                  aria-selected={onRowClick ? !!isSelected : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault()
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                  className={cn(
                    "border-b outline-none last:border-b-0",
                    onRowClick &&
                      "cursor-pointer hover:bg-muted/40 focus-visible:bg-muted/60",
                    isSelected && "bg-muted/60",
                    dimmed?.(row) && "opacity-40"
                  )}
                >
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        "px-3",
                        dense ? "py-1" : "py-2",
                        numeric(c) && "text-right",
                        c.className
                      )}
                      style={{ background: heatBg(c, row[c.key]) }}
                    >
                      {cell(c, row)}
                    </td>
                  ))}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

/** The CSV of a table chart's rows (sparkline columns joined with spaces). */
export const tableChartCsv = (
  columns: TableChartColumn[],
  rows: TableChartRow[]
) =>
  toCsv(
    columns,
    rows.map((r) =>
      Object.fromEntries(
        columns.map((c) => [
          c.key,
          Array.isArray(r[c.key]) ? (r[c.key] as number[]).join(" ") : r[c.key],
        ])
      )
    )
  )
