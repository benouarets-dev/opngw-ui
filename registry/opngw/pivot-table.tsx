"use client"

import { ChevronRightIcon, DownloadIcon } from "lucide-react"
import * as React from "react"

import { ChartScroll } from "@/components/opngw/chart-card"
import { fill, sequential, toCsv } from "@/components/opngw/chart-kit"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { cn } from "@/lib/utils"

/** How the values of a cell are combined. */
export type PivotAggregate = "sum" | "avg" | "count" | "min" | "max"

/** A row of the source data: dimension values and numbers. */
export type PivotRow = Record<string, string | number | null>

/** A field of the data that can go to the rows, the columns or the values. */
export interface PivotField {
  key: string
  label: string
  /** Formats the aggregated values of a measure. */
  format?: (value: number) => string
}

/** A value of the pivot: a measure and how it is aggregated. */
export interface PivotValue {
  field: string
  aggregate: PivotAggregate
}

/** The layout of the pivot. */
export interface PivotConfig {
  /** Row dimensions, outermost first (nested groups). */
  rows: string[]
  /** One column dimension, or none for a single total column per value. */
  column?: string
  values: PivotValue[]
}

/** The texts of the pivot table. */
export interface PivotTableLabels {
  total: string
  grandTotal: string
  rows: string
  column: string
  value: string
  none: string
  aggregates: Record<PivotAggregate, string>
  /** Header of a value: `{aggregate}`, `{field}`. */
  valueHeader: string
  expand: string
  collapse: string
  expandAll: string
  collapseAll: string
  exportCsv: string
  heat: string
  empty: string
  /** Accessible caption: `{rows}`, `{column}`, `{values}`. */
  caption: string
  addRow: string
  removeRow: string
  /** Under the table when it is wider than its box. */
  scrollHint: string
}

export const PIVOT_TABLE_LABELS: PivotTableLabels = {
  total: "Total",
  grandTotal: "Grand total",
  rows: "Rows",
  column: "Columns",
  value: "Values",
  none: "None",
  aggregates: {
    sum: "Sum",
    avg: "Average",
    count: "Count",
    min: "Min",
    max: "Max",
  },
  valueHeader: "{aggregate} of {field}",
  expand: "Expand",
  collapse: "Collapse",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  exportCsv: "Export CSV",
  heat: "Heat colouring",
  empty: "No data",
  caption: "Pivot of {values} by {rows} and {column}",
  addRow: "Add row dimension",
  removeRow: "Remove",
  scrollHint: "Scroll sideways to see more columns",
}

const aggregate = (rows: PivotRow[], field: string, how: PivotAggregate) => {
  if (how === "count") return rows.length
  const values = rows
    .map((r) => r[field])
    .filter((v): v is number => typeof v === "number" && !Number.isNaN(v))
  if (values.length === 0) return null
  switch (how) {
    case "sum":
      return values.reduce((s, v) => s + v, 0)
    case "avg":
      return values.reduce((s, v) => s + v, 0) / values.length
    case "min":
      return Math.min(...values)
    case "max":
      return Math.max(...values)
  }
}

interface Group {
  path: string[]
  key: string
  value: string
  depth: number
  rows: PivotRow[]
  children: Group[]
}

const groupRows = (
  rows: PivotRow[],
  dims: string[],
  depth = 0,
  path: string[] = []
): Group[] => {
  if (depth >= dims.length) return []
  const map = new Map<string, PivotRow[]>()
  for (const r of rows) {
    const v = String(r[dims[depth]] ?? "")
    map.set(v, [...(map.get(v) ?? []), r])
  }
  return [...map.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([value, list]) => {
      const p = [...path, value]
      return {
        path: p,
        key: p.join("\u0000"),
        value,
        depth,
        rows: list,
        children: groupRows(list, dims, depth + 1, p),
      }
    })
}

/**
 * A pivot table: rows grouped by one or more dimensions (expandable, with subtotals), one
 * optional column dimension, and values aggregated as sum, average, count, min or max, with row,
 * column and grand totals. Heat colouring shades each value's cells in one hue by magnitude (per
 * value, totals excluded); text stays in text ink. `configurable` shows the field pickers above
 * the table; `onExportCsv` receives the fully expanded table as CSV. Controlled with
 * `config`/`onConfigChange` or uncontrolled with `defaultConfig`.
 */
export function PivotTable({
  data,
  fields,
  config: configProp,
  defaultConfig,
  onConfigChange,
  configurable = false,
  heat: heatProp,
  defaultHeat = true,
  onHeatChange,
  showTotals = true,
  defaultExpandedDepth = 0,
  heatColor = "var(--chart-1)",
  onExportCsv,
  onCellClick,
  locale = "en-US",
  labels: custom,
  className,
}: {
  data: PivotRow[]
  /** Labels and formats of the dimensions and measures. */
  fields: PivotField[]
  config?: PivotConfig
  defaultConfig?: PivotConfig
  onConfigChange?: (config: PivotConfig) => void
  /** Field pickers for rows, column and values. */
  configurable?: boolean
  heat?: boolean
  defaultHeat?: boolean
  onHeatChange?: (heat: boolean) => void
  showTotals?: boolean
  /** Group levels open at first (0 = only the outermost groups). */
  defaultExpandedDepth?: number
  /** The hue of the heat colouring. */
  heatColor?: string
  /** Shows the export button; called with the CSV text. */
  onExportCsv?: (csv: string) => void
  /** A click on a body cell: the row path and the column value (e.g. cross-filter). */
  onCellClick?: (cell: { path: string[]; column?: string }) => void
  locale?: string
  labels?: Partial<PivotTableLabels>
  className?: string
}) {
  const labels = {
    ...PIVOT_TABLE_LABELS,
    ...custom,
    aggregates: { ...PIVOT_TABLE_LABELS.aggregates, ...custom?.aggregates },
  }
  const [ownConfig, setOwnConfig] = React.useState<PivotConfig>(
    defaultConfig ?? configProp ?? { rows: [], values: [] }
  )
  const config = configProp ?? ownConfig
  const setConfig = (next: PivotConfig) => {
    setOwnConfig(next)
    onConfigChange?.(next)
  }
  const [ownHeat, setOwnHeat] = React.useState(defaultHeat)
  const heat = heatProp ?? ownHeat
  const groups = React.useMemo(
    () => groupRows(data, config.rows),
    [data, config.rows]
  )
  const [toggled, setToggled] = React.useState<Set<string>>(new Set())
  const isOpen = (g: Group) =>
    g.depth < defaultExpandedDepth !== toggled.has(g.key)
  const number = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 2,
  })
  const field = (key: string) => fields.find((f) => f.key === key)
  const fieldLabel = (key: string) => field(key)?.label ?? key
  const columns = config.column
    ? [...new Set(data.map((r) => String(r[config.column!] ?? "")))].sort(
        (a, b) => a.localeCompare(b)
      )
    : []
  const colKeys: (string | undefined)[] = config.column
    ? [...columns, ...(showTotals ? [undefined] : [])]
    : [undefined]
  const format = (v: PivotValue, n: number | null) => {
    if (n === null) return "–"
    if (v.aggregate === "count") return number.format(n)
    return field(v.field)?.format?.(n) ?? number.format(n)
  }
  const cellValue = (rows: PivotRow[], v: PivotValue, col?: string) =>
    aggregate(
      col === undefined
        ? rows
        : rows.filter((r) => String(r[config.column!] ?? "") === col),
      v.field,
      v.aggregate
    )
  // Heat scale per value over the leaf-level body cells (not totals).
  const ranges = config.values.map((v) => {
    let min = Infinity
    let max = -Infinity
    const walk = (gs: Group[]) => {
      for (const g of gs) {
        if (g.children.length) walk(g.children)
        else
          for (const c of columns.length ? columns : [undefined]) {
            const n = cellValue(g.rows, v, c)
            if (n !== null) {
              min = Math.min(min, n)
              max = Math.max(max, n)
            }
          }
      }
    }
    walk(groups)
    return { min, max }
  })
  const background = (i: number, n: number | null, total: boolean) => {
    if (!heat || total || n === null) return undefined
    const { min, max } = ranges[i]
    if (!(max > min)) return undefined
    return sequential(((n - min) / (max - min)) * 0.55, heatColor)
  }

  const valueHeader = (v: PivotValue) =>
    fill(labels.valueHeader, {
      aggregate: labels.aggregates[v.aggregate],
      field: v.aggregate === "count" ? "" : fieldLabel(v.field),
    }).trim()

  const visible: Group[] = []
  const walk = (gs: Group[]) => {
    for (const g of gs) {
      visible.push(g)
      if (g.children.length && isOpen(g)) walk(g.children)
    }
  }
  walk(groups)

  const exportCsv = () => {
    const header = [
      ...config.rows.map((r) => ({ key: r, label: fieldLabel(r) })),
    ]
    const cells: { key: string; label: string }[] = []
    colKeys.forEach((c, ci) =>
      config.values.forEach((v, vi) =>
        cells.push({
          key: `c${ci}v${vi}`,
          label: [c ?? (config.column ? labels.total : ""), valueHeader(v)]
            .filter(Boolean)
            .join(" · "),
        })
      )
    )
    const out: Record<string, unknown>[] = []
    const all = (gs: Group[]) => {
      for (const g of gs) {
        const row: Record<string, unknown> = {}
        config.rows.forEach((r, i) => (row[r] = g.path[i] ?? labels.total))
        colKeys.forEach((c, ci) =>
          config.values.forEach(
            (v, vi) => (row[`c${ci}v${vi}`] = cellValue(g.rows, v, c))
          )
        )
        out.push(row)
        all(g.children)
      }
    }
    all(groups)
    onExportCsv?.(toCsv([...header, ...cells], out))
  }

  const allKeys = () => {
    const keys: string[] = []
    const w = (gs: Group[]) =>
      gs.forEach((g) => {
        if (g.children.length) keys.push(g.key)
        w(g.children)
      })
    w(groups)
    return keys
  }
  const setAll = (open: boolean) =>
    setToggled(
      new Set(
        allKeys().filter(
          (k) => k.split("\u0000").length - 1 < defaultExpandedDepth !== open
        )
      )
    )

  const caption = fill(labels.caption, {
    rows: config.rows.map(fieldLabel).join(", ") || labels.none,
    column: config.column ? fieldLabel(config.column) : labels.none,
    values: config.values.map(valueHeader).join(", "),
  })
  const nested = config.rows.length > 1

  return (
    <div
      data-slot="pivot-table"
      className={cn("flex flex-col gap-3", className)}
    >
      {(configurable || onExportCsv || nested) && (
        <div className="flex flex-wrap items-end gap-3">
          {configurable && (
            <PivotConfigurator
              fields={fields}
              config={config}
              onChange={setConfig}
              labels={labels}
            />
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-primary"
                checked={heat}
                onChange={(e) => {
                  setOwnHeat(e.target.checked)
                  onHeatChange?.(e.target.checked)
                }}
              />
              {labels.heat}
            </label>
            {nested && (
              <>
                <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
                  {labels.expandAll}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setAll(false)}>
                  {labels.collapseAll}
                </Button>
              </>
            )}
            {onExportCsv && (
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <DownloadIcon data-icon="inline-start" />
                {labels.exportCsv}
              </Button>
            )}
          </div>
        </div>
      )}
      {data.length === 0 || config.values.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-md border text-sm text-muted-foreground">
          {labels.empty}
        </div>
      ) : (
        <ChartScroll
          hint={labels.scrollHint}
          frameClassName="rounded-md border"
        >
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              {config.column && config.values.length > 1 && (
                <tr>
                  <th className="sticky left-0 z-10 border-b bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]" />
                  {colKeys.map((c, ci) => (
                    <th
                      key={ci}
                      colSpan={config.values.length}
                      scope="colgroup"
                      className="border-b border-l px-3 py-1.5 text-center font-medium"
                    >
                      {c ?? labels.total}
                    </th>
                  ))}
                </tr>
              )}
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 border-b bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))] px-3 py-2 text-left font-medium"
                >
                  {config.rows.map(fieldLabel).join(" / ")}
                </th>
                {colKeys.map((c, ci) =>
                  config.values.map((v, vi) => (
                    <th
                      key={`${ci}-${vi}`}
                      scope="col"
                      className={cn(
                        "border-b px-3 py-2 text-right font-medium whitespace-nowrap",
                        vi === 0 && config.column && "border-l"
                      )}
                    >
                      {config.column && config.values.length === 1
                        ? (c ?? labels.total)
                        : valueHeader(v)}
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody>
              {visible.map((g) => {
                const parent = g.children.length > 0
                const open = parent && isOpen(g)
                return (
                  <tr
                    key={g.key}
                    className={cn(
                      "border-b last:border-b-0",
                      parent && "font-medium"
                    )}
                  >
                    <th
                      scope="row"
                      className="sticky left-0 z-10 max-w-48 bg-background px-3 py-1.5 text-left font-[inherit]"
                      style={{ paddingLeft: 12 + g.depth * 20 }}
                    >
                      {parent ? (
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`${open ? labels.collapse : labels.expand}: ${g.value}`}
                          onClick={() =>
                            setToggled((s) => {
                              const n = new Set(s)
                              if (n.has(g.key)) n.delete(g.key)
                              else n.add(g.key)
                              return n
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ChevronRightIcon
                            aria-hidden
                            className={cn(
                              "size-4 text-muted-foreground transition-transform",
                              open && "rotate-90"
                            )}
                          />
                          {g.value}
                        </button>
                      ) : (
                        <span className={cn(nested && "pl-5")}>{g.value}</span>
                      )}
                    </th>
                    {colKeys.map((c, ci) =>
                      config.values.map((v, vi) => {
                        const n = cellValue(g.rows, v, c)
                        const total = c === undefined && !!config.column
                        return (
                          <td
                            key={`${ci}-${vi}`}
                            onClick={
                              onCellClick
                                ? () => onCellClick({ path: g.path, column: c })
                                : undefined
                            }
                            className={cn(
                              "px-3 py-1.5 text-right font-mono tabular-nums",
                              vi === 0 && config.column && "border-l",
                              total && "bg-muted/40 font-medium",
                              onCellClick && "cursor-pointer hover:underline"
                            )}
                            style={{
                              background: parent
                                ? undefined
                                : background(vi, n, total),
                            }}
                          >
                            {format(v, n)}
                          </td>
                        )
                      })
                    )}
                  </tr>
                )
              })}
            </tbody>
            {showTotals && (
              <tfoot className="bg-muted/50 font-medium">
                <tr className="border-t">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))] px-3 py-2 text-left"
                  >
                    {labels.grandTotal}
                  </th>
                  {colKeys.map((c, ci) =>
                    config.values.map((v, vi) => (
                      <td
                        key={`${ci}-${vi}`}
                        className={cn(
                          "px-3 py-2 text-right font-mono tabular-nums",
                          vi === 0 && config.column && "border-l"
                        )}
                      >
                        {format(v, cellValue(data, v, c))}
                      </td>
                    ))
                  )}
                </tr>
              </tfoot>
            )}
          </table>
        </ChartScroll>
      )}
    </div>
  )
}

/** The field pickers of a pivot: row dimensions (ordered), the column and the values. */
export function PivotConfigurator({
  fields,
  config,
  onChange,
  labels: custom,
}: {
  fields: PivotField[]
  config: PivotConfig
  onChange: (config: PivotConfig) => void
  labels?: Partial<PivotTableLabels>
}) {
  const labels = {
    ...PIVOT_TABLE_LABELS,
    ...custom,
    aggregates: { ...PIVOT_TABLE_LABELS.aggregates, ...custom?.aggregates },
  }
  const free = fields.filter(
    (f) => !config.rows.includes(f.key) && f.key !== config.column
  )
  const value = config.values[0] ?? { field: fields[0]?.key, aggregate: "sum" }
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {labels.rows}
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {config.rows.map((r) => (
            <span
              key={r}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-muted pr-1 pl-2 text-xs"
            >
              {fields.find((f) => f.key === r)?.label ?? r}
              <button
                type="button"
                aria-label={`${labels.removeRow}: ${r}`}
                className="rounded-sm px-1 text-muted-foreground hover:text-foreground"
                onClick={() =>
                  onChange({
                    ...config,
                    rows: config.rows.filter((x) => x !== r),
                  })
                }
              >
                ×
              </button>
            </span>
          ))}
          {free.length > 0 && (
            <NativeSelect
              size="sm"
              aria-label={labels.addRow}
              value=""
              onChange={(e) =>
                e.target.value &&
                onChange({ ...config, rows: [...config.rows, e.target.value] })
              }
            >
              <NativeSelectOption value="">+</NativeSelectOption>
              {free.map((f) => (
                <NativeSelectOption key={f.key} value={f.key}>
                  {f.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {labels.column}
        </span>
        <NativeSelect
          size="sm"
          value={config.column ?? ""}
          onChange={(e) =>
            onChange({ ...config, column: e.target.value || undefined })
          }
        >
          <NativeSelectOption value="">{labels.none}</NativeSelectOption>
          {fields
            .filter((f) => !config.rows.includes(f.key))
            .map((f) => (
              <NativeSelectOption key={f.key} value={f.key}>
                {f.label}
              </NativeSelectOption>
            ))}
        </NativeSelect>
      </label>
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {labels.value}
        </span>
        <div className="flex items-center gap-1">
          <NativeSelect
            size="sm"
            aria-label={labels.aggregates[value.aggregate]}
            value={value.aggregate}
            onChange={(e) =>
              onChange({
                ...config,
                values: [
                  { ...value, aggregate: e.target.value as PivotAggregate },
                  ...config.values.slice(1),
                ],
              })
            }
          >
            {(Object.keys(labels.aggregates) as PivotAggregate[]).map((a) => (
              <NativeSelectOption key={a} value={a}>
                {labels.aggregates[a]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect
            size="sm"
            aria-label={labels.value}
            value={value.field}
            onChange={(e) =>
              onChange({
                ...config,
                values: [
                  { ...value, field: e.target.value },
                  ...config.values.slice(1),
                ],
              })
            }
          >
            {fields.map((f) => (
              <NativeSelectOption key={f.key} value={f.key}>
                {f.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
    </div>
  )
}
