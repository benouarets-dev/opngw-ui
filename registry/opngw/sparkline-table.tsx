"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import * as React from "react"

import { fill, numberFormat, percentFormat } from "@/components/opngw/chart-kit"
import { Sparkline } from "@/components/opngw/sparkline"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

/** A column of the sparkline table. */
export type SparklineTableColumn<Row> =
  | {
      kind: "text"
      key: string
      label: string
      value: (row: Row) => React.ReactNode
    }
  | {
      kind: "number"
      key: string
      label: string
      value: (row: Row) => number
      format?: (value: number) => string
      /** An inline bar of the value against the column's largest value. */
      bar?: boolean
    }
  | {
      kind: "sparkline"
      key: string
      label: string
      values: (row: Row) => (number | null)[]
      /** `area` adds a faint fill. */
      variant?: "line" | "area" | "bars"
      /** All rows on one scale (compare levels) or each on its own (compare shapes). */
      sharedScale?: boolean
    }
  | {
      kind: "delta"
      key: string
      label: string
      /** Change as a share, e.g. 0.12 for +12 %. */
      value: (row: Row) => number
      /** A rise is bad (errors, latency, cost). */
      invert?: boolean
    }

/** The texts of the sparkline table. */
export interface SparklineTableLabels {
  /** Sort button: `{column}`. */
  sortBy: string
  empty: string
  /** Bar sparkline summary: `{label}`, `{count}`, `{min}`, `{max}`, `{last}`. */
  barsSummary: string
}

export const SPARKLINE_TABLE_LABELS: SparklineTableLabels = {
  sortBy: "Sort by {column}",
  empty: "No rows",
  barsSummary: "{label}: {count} points, min {min}, max {max}, last {last}",
}

/** A tiny column sparkline (bars), plain SVG. */
function BarSpark({
  values,
  min,
  max,
  label,
  summary,
}: {
  values: (number | null)[]
  min: number
  max: number
  label: string
  summary: string
}) {
  const w = 100 / Math.max(1, values.length)
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      role="img"
      aria-label={summary}
      className="h-8 w-24"
    >
      <title>{label}</title>
      {values.map((v, i) =>
        v === null ? null : (
          <rect
            key={i}
            x={i * w + 0.4}
            width={Math.max(0.4, w - 0.8)}
            y={32 - ((v - min) / (max - min || 1)) * 30 - 1}
            height={((v - min) / (max - min || 1)) * 30 + 1}
            fill="var(--chart-1)"
            fillOpacity={i === values.length - 1 ? 1 : 0.6}
          />
        )
      )}
    </svg>
  )
}

/**
 * A table whose rows carry their own charts: text columns, numbers with an optional inline bar,
 * sparklines (line, area or column bars; shared or per-row scale) and deltas with an arrow and
 * sign (never colour alone; `invert` for metrics where up is bad). Numeric columns sort on
 * click; `onRowClick` makes rows open a detail. Sized for 5–30 rows: services, pages, products.
 */
export function SparklineTable<Row>({
  title,
  description,
  action,
  rows,
  rowKey,
  columns,
  defaultSort,
  locale = "en-US",
  onRowClick,
  bare = false,
  labels: custom,
  className,
}: {
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  rows: Row[]
  rowKey: (row: Row) => string
  columns: SparklineTableColumn<Row>[]
  /** Initial sort: a number or delta column key and direction. */
  defaultSort?: { key: string; direction: "asc" | "desc" }
  locale?: string
  onRowClick?: (row: Row) => void
  /** Without the card. */
  bare?: boolean
  labels?: Partial<SparklineTableLabels>
  className?: string
}) {
  const labels = { ...SPARKLINE_TABLE_LABELS, ...custom }
  const number = numberFormat(locale)
  const percent = percentFormat(locale, 1)
  const [sort, setSort] = React.useState(defaultSort)
  const sortable = (c: SparklineTableColumn<Row>) =>
    c.kind === "number" || c.kind === "delta"
  const sorted = [...rows]
  const sortCol = columns.find((c) => c.key === sort?.key)
  if (
    sort &&
    sortCol &&
    (sortCol.kind === "number" || sortCol.kind === "delta")
  )
    sorted.sort(
      (a, b) =>
        (sortCol.value(a) - sortCol.value(b)) *
        (sort.direction === "asc" ? 1 : -1)
    )
  const maxOf = new Map<string, number>()
  const scaleOf = new Map<string, [number, number]>()
  for (const c of columns) {
    if (c.kind === "number" && c.bar)
      maxOf.set(c.key, Math.max(0, ...rows.map(c.value)))
    if (c.kind === "sparkline") {
      const all = rows
        .flatMap((r) => c.values(r))
        .filter((v): v is number => v !== null)
      scaleOf.set(c.key, [Math.min(...all), Math.max(...all)])
    }
  }
  const table = (
    <Table data-slot="sparkline-table" className={bare ? className : undefined}>
      <TableHeader>
        <TableRow>
          {columns.map((c) => {
            const numeric = c.kind !== "text"
            const active = sort?.key === c.key
            return (
              <TableHead
                key={c.key}
                scope="col"
                className={cn(numeric && "text-right")}
                aria-sort={
                  active
                    ? sort?.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {sortable(c) ? (
                  <button
                    type="button"
                    aria-label={fill(labels.sortBy, { column: c.label })}
                    onClick={() =>
                      setSort({
                        key: c.key,
                        direction:
                          active && sort?.direction === "desc" ? "asc" : "desc",
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {c.label}
                    {active &&
                      (sort?.direction === "asc" ? (
                        <ArrowUpIcon aria-hidden className="size-3" />
                      ) : (
                        <ArrowDownIcon aria-hidden className="size-3" />
                      ))}
                  </button>
                ) : (
                  c.label
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className="h-20 text-center text-muted-foreground"
            >
              {labels.empty}
            </TableCell>
          </TableRow>
        )}
        {sorted.map((row) => (
          <TableRow
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            onKeyDown={
              onRowClick
                ? (e) => {
                    if (e.key === "Enter") onRowClick(row)
                  }
                : undefined
            }
            tabIndex={onRowClick ? 0 : undefined}
            className={cn(onRowClick && "cursor-pointer")}
          >
            {columns.map((c) => {
              if (c.kind === "text")
                return <TableCell key={c.key}>{c.value(row)}</TableCell>
              if (c.kind === "number") {
                const v = c.value(row)
                const max = maxOf.get(c.key) ?? 0
                return (
                  <TableCell key={c.key} className="text-right">
                    <span className="inline-flex items-center justify-end gap-2">
                      {c.bar && (
                        <span
                          aria-hidden
                          className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"
                        >
                          <span
                            className="block h-full rounded-full bg-[var(--chart-1)]"
                            style={{ width: `${max ? (v / max) * 100 : 0}%` }}
                          />
                        </span>
                      )}
                      <span className="w-16 font-mono tabular-nums">
                        {(c.format ?? number.format)(v)}
                      </span>
                    </span>
                  </TableCell>
                )
              }
              if (c.kind === "delta") {
                const v = c.value(row)
                const good = c.invert ? v <= 0 : v >= 0
                const Icon = v >= 0 ? ArrowUpIcon : ArrowDownIcon
                return (
                  <TableCell key={c.key} className="text-right">
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 font-mono text-xs tabular-nums",
                        v === 0
                          ? "text-muted-foreground"
                          : good
                            ? "text-success"
                            : "text-destructive"
                      )}
                    >
                      {v !== 0 && <Icon aria-hidden className="size-3" />}
                      {v > 0 ? "+" : ""}
                      {percent(v)}
                    </span>
                  </TableCell>
                )
              }
              const values = c.values(row)
              const [lo, hi] = c.sharedScale
                ? (scaleOf.get(c.key) ?? [0, 1])
                : [undefined, undefined]
              const label = `${String(rowKey(row))} ${c.label}`
              const m = values.filter((v): v is number => v !== null)
              return (
                <TableCell key={c.key} className="text-right">
                  <span className="inline-flex justify-end">
                    {c.variant === "bars" ? (
                      <BarSpark
                        values={values}
                        min={Math.min(0, lo ?? Math.min(...m))}
                        max={hi ?? Math.max(...m)}
                        label={label}
                        summary={fill(labels.barsSummary, {
                          label,
                          count: m.length,
                          min: number.format(Math.min(...m)),
                          max: number.format(Math.max(...m)),
                          last: number.format(m.at(-1) ?? 0),
                        })}
                      />
                    ) : (
                      <Sparkline
                        values={values}
                        kind={c.variant === "area" ? "area" : "line"}
                        label={label}
                        min={lo}
                        max={hi}
                        format={(v) => number.format(v)}
                        className="h-8 w-24"
                      />
                    )}
                  </span>
                </TableCell>
              )
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
  if (bare) return table
  return (
    <Card className={cn("gap-2", className)}>
      {(title || description || action) && (
        <CardHeader>
          {title && <CardTitle>{title}</CardTitle>}
          {description && <CardDescription>{description}</CardDescription>}
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
      )}
      <CardContent>{table}</CardContent>
    </Card>
  )
}
