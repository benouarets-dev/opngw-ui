"use client"

import {
  AreaChartIcon,
  BarChart3Icon,
  BarChartHorizontalIcon,
  BracesIcon,
  LineChartIcon,
  PieChartIcon,
  PlusIcon,
  TableIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard, ChartLegend } from "@/components/opngw/chart-card"
import {
  compactNumber,
  fill,
  OTHER_COLOR,
  SERIES_LIMIT,
  type ChartSeries,
} from "@/components/opngw/chart-kit"
import { Button } from "@/components/ui/button"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** The chart types of the builder. */
export type BuilderChartType =
  "column" | "bar" | "line" | "area" | "pie" | "table"

/** How a measure is aggregated per category. */
export type BuilderAggregate = "sum" | "avg" | "count" | "min" | "max"

/** A field of a dataset. */
export interface BuilderField {
  key: string
  label: string
  role: "dimension" | "measure"
  /** The unit of a measure; measures of different units render as small multiples, never on two axes. */
  unit?: string
}

/** A dataset to build charts from. */
export interface BuilderDataset {
  key: string
  label: string
  fields: BuilderField[]
  rows: Record<string, unknown>[]
}

/** A measure of a chart spec. */
export interface BuilderMeasure {
  field: string
  aggregate: BuilderAggregate
}

/** The options of a chart spec. */
export interface ChartSpecOptions {
  /** Stack the series (column, bar, area). */
  stacked: boolean
  legend: boolean
  grid: boolean
  /** Value labels on the marks. */
  values: boolean
  sort: "none" | "asc" | "desc"
  /** Show only the first n categories after sorting (0 = all). */
  limit: number
  curve: "linear" | "monotone"
}

/**
 * The output of the chart builder: everything needed to render the chart again (store it with
 * the dashboard, pass it to `ChartSpecPreview`).
 */
export interface ChartSpec {
  title: string
  dataset: string
  type: BuilderChartType
  /** The category axis. */
  dimension: string
  /** Splits a single measure into series by this dimension's values (top 4 + Other). */
  breakdown?: string
  measures: BuilderMeasure[]
  /** Palette slot (1–5) per series name; series without one take the slot of their position. */
  colors: Record<string, number>
  options: ChartSpecOptions
}

export const DEFAULT_CHART_SPEC_OPTIONS: ChartSpecOptions = {
  stacked: false,
  legend: true,
  grid: true,
  values: false,
  sort: "none",
  limit: 0,
  curve: "monotone",
}

/** The texts of the chart builder. */
export interface ChartBuilderLabels {
  dataset: string
  chartType: string
  types: Record<BuilderChartType, string>
  dimension: string
  breakdown: string
  none: string
  measures: string
  addMeasure: string
  removeMeasure: string
  aggregates: Record<BuilderAggregate, string>
  colors: string
  /** Name of a colour choice: `{series}`, `{slot}`. */
  colorSlot: string
  options: string
  stacked: string
  legend: string
  grid: string
  values: string
  sort: string
  sorts: Record<ChartSpecOptions["sort"], string>
  limit: string
  curve: string
  curves: Record<ChartSpecOptions["curve"], string>
  title: string
  showSpec: string
  hideSpec: string
  preview: string
  other: string
  /** Series name of a measure: `{aggregate}`, `{field}`. */
  measureName: string
  /** Accessible summary of the preview: `{type}`, `{series}`, `{dimension}`, `{count}`. */
  summary: string
  /** Note when measures of different units are split: `{count}`. */
  multiples: string
  empty: string
}

export const CHART_BUILDER_LABELS: ChartBuilderLabels = {
  dataset: "Dataset",
  chartType: "Chart type",
  types: {
    column: "Column",
    bar: "Bar",
    line: "Line",
    area: "Area",
    pie: "Pie",
    table: "Table",
  },
  dimension: "Dimension",
  breakdown: "Break down by",
  none: "None",
  measures: "Measures",
  addMeasure: "Add measure",
  removeMeasure: "Remove measure",
  aggregates: {
    sum: "Sum",
    avg: "Average",
    count: "Count",
    min: "Min",
    max: "Max",
  },
  colors: "Colours",
  colorSlot: "{series}: colour {slot}",
  options: "Options",
  stacked: "Stacked",
  legend: "Legend",
  grid: "Grid lines",
  values: "Value labels",
  sort: "Sort",
  sorts: { none: "Natural", asc: "Ascending", desc: "Descending" },
  limit: "Top n (0 = all)",
  curve: "Line",
  curves: { linear: "Straight", monotone: "Smooth" },
  title: "Title",
  showSpec: "Show spec",
  hideSpec: "Hide spec",
  preview: "Preview",
  other: "Other",
  measureName: "{aggregate} of {field}",
  summary: "{type} chart of {series} by {dimension}, {count} categories",
  multiples:
    "Measures with different units are shown as {count} small multiples.",
  empty: "Pick a dimension and a measure",
}

const TYPE_ICONS: Record<BuilderChartType, React.ElementType> = {
  column: BarChart3Icon,
  bar: BarChartHorizontalIcon,
  line: LineChartIcon,
  area: AreaChartIcon,
  pie: PieChartIcon,
  table: TableIcon,
}

const aggregate = (values: number[], how: BuilderAggregate) => {
  if (how === "count") return values.length
  if (values.length === 0) return 0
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

/** The rows and series a spec draws: one row per category with `s0`…`s4` (and `__other`). */
export interface ChartSpecData {
  rows: Record<string, string | number>[]
  series: (ChartSeries & { color: string })[]
}

/**
 * Computes what a spec draws from its dataset: groups rows by the dimension, aggregates each
 * measure (or the one measure per breakdown value, top four plus "Other"), sorts and limits.
 * Series colours come from the spec's palette slots, else from their position.
 */
export function chartSpecData(
  spec: ChartSpec,
  dataset: BuilderDataset | undefined,
  labels: Pick<
    ChartBuilderLabels,
    "other" | "measureName" | "aggregates"
  > = CHART_BUILDER_LABELS
): ChartSpecData {
  if (!dataset || !spec.dimension || spec.measures.length === 0)
    return { rows: [], series: [] }
  const fieldLabel = (key: string) =>
    dataset.fields.find((f) => f.key === key)?.label ?? key
  const categories = new Map<string, Record<string, unknown>[]>()
  for (const r of dataset.rows) {
    const k = String(r[spec.dimension] ?? "")
    categories.set(k, [...(categories.get(k) ?? []), r])
  }
  const nums = (rows: Record<string, unknown>[], field: string) =>
    rows.map((r) => Number(r[field])).filter((n) => !Number.isNaN(n))

  let names: string[]
  let value: (rows: Record<string, unknown>[], s: number) => number
  let otherOf: ((rows: Record<string, unknown>[]) => number) | null = null
  if (spec.breakdown && spec.measures.length >= 1) {
    const m = spec.measures[0]
    const totals = new Map<string, number>()
    for (const r of dataset.rows) {
      const b = String(r[spec.breakdown] ?? "")
      totals.set(b, (totals.get(b) ?? 0) + (Number(r[m.field]) || 0))
    }
    const ordered = [...totals.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k)
    const fold = ordered.length > SERIES_LIMIT
    names = fold ? ordered.slice(0, SERIES_LIMIT - 1) : ordered
    const rest = new Set(fold ? ordered.slice(SERIES_LIMIT - 1) : [])
    value = (rows, s) =>
      aggregate(
        nums(
          rows.filter((r) => String(r[spec.breakdown!]) === names[s]),
          m.field
        ),
        m.aggregate
      )
    if (fold)
      otherOf = (rows) =>
        aggregate(
          nums(
            rows.filter((r) => rest.has(String(r[spec.breakdown!]))),
            m.field
          ),
          m.aggregate
        )
  } else {
    const measures = spec.measures.slice(0, SERIES_LIMIT)
    names = measures.map((m) =>
      m.aggregate === "count"
        ? labels.aggregates.count
        : fill(labels.measureName, {
            aggregate: labels.aggregates[m.aggregate],
            field: fieldLabel(m.field),
          })
    )
    value = (rows, s) =>
      aggregate(nums(rows, measures[s].field), measures[s].aggregate)
  }
  let rows = [...categories.entries()].map(([category, list]) => {
    const row: Record<string, string | number> = { category }
    names.forEach((_, s) => (row[`s${s}`] = value(list, s)))
    if (otherOf) row.__other = otherOf(list)
    return row
  })
  if (spec.options.sort !== "none") {
    const total = (r: Record<string, string | number>) =>
      names.reduce((s, _, i) => s + Number(r[`s${i}`]), 0) +
      Number(r.__other ?? 0)
    const dir = spec.options.sort === "asc" ? 1 : -1
    rows.sort((a, b) => (total(a) - total(b)) * dir)
  } else {
    rows.sort((a, b) =>
      String(a.category).localeCompare(String(b.category), undefined, {
        numeric: true,
      })
    )
  }
  if (spec.options.limit > 0) rows = rows.slice(0, spec.options.limit)
  const series = names.map((label, i) => ({
    key: `s${i}`,
    label,
    color: `var(--chart-${spec.colors[label] ?? i + 1})`,
  }))
  if (otherOf)
    series.push({ key: "__other", label: labels.other, color: OTHER_COLOR })
  return { rows, series }
}

/**
 * Renders a chart spec with recharts in a `ChartCard` (legend for two or more series, a table
 * view, an accessible summary). Measures of different units are never put on two axes: they
 * render as small multiples, one chart per unit. `onSelect` is called with the category of a
 * clicked bar, point or slice (cross-filtering).
 */
export function ChartSpecPreview({
  spec,
  datasets,
  height = 260,
  bare = false,
  onSelect,
  isDimmed,
  locale = "en-US",
  labels: custom,
  className,
}: {
  spec: ChartSpec
  datasets: BuilderDataset[]
  height?: number
  bare?: boolean
  onSelect?: (dimension: string, value: string) => void
  /** Whether the mark of a category is faded (another category is selected). */
  isDimmed?: (value: string) => boolean
  locale?: string
  labels?: Partial<ChartBuilderLabels>
  className?: string
}) {
  const labels = { ...CHART_BUILDER_LABELS, ...custom }
  const dataset = datasets.find((d) => d.key === spec.dataset)
  const unitOf = (m: BuilderMeasure) =>
    m.aggregate === "count"
      ? "count"
      : (dataset?.fields.find((f) => f.key === m.field)?.unit ?? "")
  const units = [...new Set(spec.measures.map(unitOf))]
  if (!spec.breakdown && units.length > 1 && spec.type !== "table") {
    return (
      <div className={cn("flex flex-col gap-3", className)}>
        {spec.title && <div className="text-sm font-medium">{spec.title}</div>}
        <p className="text-xs text-muted-foreground">
          {fill(labels.multiples, { count: units.length })}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {units.map((u) => (
            <ChartSpecPreview
              key={u}
              bare
              spec={{
                ...spec,
                title: "",
                measures: spec.measures.filter((m) => unitOf(m) === u),
              }}
              datasets={datasets}
              height={Math.round(height * 0.75)}
              onSelect={onSelect}
              isDimmed={isDimmed}
              locale={locale}
              labels={custom}
              className="rounded-md border p-3"
            />
          ))}
        </div>
      </div>
    )
  }
  const { rows, series } = chartSpecData(spec, dataset, labels)
  const dimLabel =
    dataset?.fields.find((f) => f.key === spec.dimension)?.label ??
    spec.dimension
  const number = new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: 2,
  })
  const short = compactNumber(locale)
  const config = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const summary = fill(labels.summary, {
    type: labels.types[spec.type],
    series: series.map((s) => s.label).join(", "),
    dimension: dimLabel,
    count: rows.length,
  })
  const table = {
    columns: [
      { key: "category", label: dimLabel },
      ...series.map((s) => ({
        key: s.key,
        label: s.label,
        numeric: true,
        format: (v: unknown) => number.format(Number(v)),
      })),
    ],
    rows,
  }
  const legend =
    series.length >= 2 && spec.options.legend && spec.type !== "pie" ? (
      <ChartLegend
        items={series.map((s) => ({
          key: s.key,
          label: s.label,
          color: s.color,
        }))}
      />
    ) : null
  const select = onSelect
    ? (category: unknown) => onSelect(spec.dimension, String(category))
    : undefined
  const opacity = (category: unknown) =>
    isDimmed?.(String(category)) ? 0.3 : 1
  const stackId = spec.options.stacked ? "a" : undefined
  const tooltip = (
    <ChartTooltip
      content={
        <ChartTooltipContent
          formatter={(v, name, item) => (
            <span className="flex w-full items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="size-2.5 rounded-[2px]"
                  style={{ background: item.color }}
                />
                {config[String(name)]?.label ?? name}
              </span>
              <span className="font-mono font-medium text-foreground tabular-nums">
                {number.format(Number(v))}
              </span>
            </span>
          )}
        />
      }
    />
  )
  const axisValue = (v: number) => short(v)
  let chart: React.ReactNode = null
  if (spec.type === "pie") {
    const s = series[0]
    const sorted = [...rows].sort((a, b) => Number(b[s.key]) - Number(a[s.key]))
    const slices =
      sorted.length > SERIES_LIMIT
        ? [
            ...sorted.slice(0, SERIES_LIMIT - 1),
            {
              category: labels.other,
              [s.key]: sorted
                .slice(SERIES_LIMIT - 1)
                .reduce((t, r) => t + Number(r[s.key]), 0),
              __fold: 1,
            },
          ]
        : sorted
    const colorOf = (i: number, r: Record<string, unknown>) =>
      r.__fold ? OTHER_COLOR : `var(--chart-${i + 1})`
    chart = (
      <div className="flex flex-col gap-3">
        <ChartContainer
          config={{ [s.key]: { label: s.label } }}
          className="mx-auto aspect-square w-full max-w-64"
        >
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  nameKey="category"
                  formatter={(v, _n, item) => (
                    <span className="flex w-full items-center justify-between gap-4">
                      <span className="text-muted-foreground">
                        {String(item.payload?.category)}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {number.format(Number(v))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Pie
              data={slices}
              dataKey={s.key}
              nameKey="category"
              innerRadius="55%"
              outerRadius="90%"
              paddingAngle={1}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={false}
              onClick={(_, i) =>
                !("__fold" in slices[i]) && select?.(slices[i]?.category)
              }
            >
              {slices.map((r, i) => (
                <Cell
                  key={String(r.category)}
                  fill={colorOf(i, r)}
                  opacity={opacity(r.category)}
                  className={cn(select && "cursor-pointer")}
                />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        {spec.options.legend && (
          <ChartLegend
            className="justify-center"
            items={slices.map((r, i) => ({
              key: String(r.category),
              label: String(r.category),
              color: colorOf(i, r),
            }))}
          />
        )}
      </div>
    )
  } else if (spec.type === "line" || spec.type === "area") {
    const Chart = spec.type === "line" ? LineChart : AreaChart
    chart = (
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <Chart
          data={rows}
          margin={{ left: 0, right: 12, top: 8 }}
          onClick={(e) => select?.(e?.activeLabel)}
        >
          {spec.options.grid && <CartesianGrid vertical={false} />}
          <XAxis
            dataKey="category"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={axisValue}
          />
          {tooltip}
          {series.map((s) =>
            spec.type === "line" ? (
              <Line
                key={s.key}
                dataKey={s.key}
                type={spec.options.curve}
                stroke={s.color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              >
                {spec.options.values && (
                  <LabelList
                    dataKey={s.key}
                    position="top"
                    className="fill-foreground"
                    formatter={(v: unknown) => short(Number(v))}
                  />
                )}
              </Line>
            ) : (
              <Area
                key={s.key}
                dataKey={s.key}
                type={spec.options.curve}
                stroke={s.color}
                fill={s.color}
                fillOpacity={spec.options.stacked ? 0.7 : 0.15}
                strokeWidth={2}
                stackId={stackId}
                isAnimationActive={false}
              />
            )
          )}
        </Chart>
      </ChartContainer>
    )
  } else if (spec.type === "column" || spec.type === "bar") {
    const horizontal = spec.type === "bar"
    chart = (
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{
          height: horizontal ? Math.max(120, rows.length * 32 + 16) : height,
        }}
      >
        <BarChart
          data={rows}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ left: 0, right: spec.options.values ? 40 : 12, top: 8 }}
          barGap={2}
        >
          {spec.options.grid && (
            <CartesianGrid vertical={horizontal} horizontal={!horizontal} />
          )}
          {horizontal ? (
            <>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="category"
                tickLine={false}
                axisLine={false}
                width={112}
              />
            </>
          ) : (
            <>
              <XAxis
                dataKey="category"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={axisValue}
              />
            </>
          )}
          {tooltip}
          {series.map((s, i) => {
            const last = !stackId || i === series.length - 1
            const r = last ? 4 : 0
            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                fill={s.color}
                stackId={stackId}
                radius={horizontal ? [0, r, r, 0] : [r, r, 0, 0]}
                stroke="var(--card)"
                strokeWidth={stackId ? 2 : 0}
                isAnimationActive={false}
                onClick={(d: { payload?: { category?: unknown } }) =>
                  select?.(d.payload?.category)
                }
                className={cn(select && "cursor-pointer")}
              >
                {rows.map((row) => (
                  <Cell
                    key={String(row.category)}
                    opacity={opacity(row.category)}
                  />
                ))}
                {spec.options.values && last && (
                  <LabelList
                    dataKey={s.key}
                    position={horizontal ? "right" : "top"}
                    className="fill-foreground"
                    formatter={(v: unknown) => short(Number(v))}
                  />
                )}
              </Bar>
            )
          })}
        </BarChart>
      </ChartContainer>
    )
  }
  return (
    <ChartCard
      bare={bare}
      title={spec.title || undefined}
      summary={summary}
      table={table}
      defaultView={spec.type === "table" ? "table" : "chart"}
      view={spec.type === "table" ? "table" : undefined}
      tableToggle={spec.type !== "table"}
      legend={legend}
      empty={rows.length === 0}
      labels={{ empty: labels.empty }}
      className={className}
    >
      {chart}
    </ChartCard>
  )
}

/** A labelled control in the builder panel. */
function Row({
  label,
  children,
  htmlFor,
}: {
  label: string
  children: React.ReactNode
  htmlFor?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  )
}

/** A starting spec for a dataset: its first dimension and first measure as columns. */
export function defaultChartSpec(dataset: BuilderDataset): ChartSpec {
  const dim = dataset.fields.find((f) => f.role === "dimension")
  const measure = dataset.fields.find((f) => f.role === "measure")
  return {
    title: dataset.label,
    dataset: dataset.key,
    type: "column",
    dimension: dim?.key ?? "",
    measures: measure ? [{ field: measure.key, aggregate: "sum" }] : [],
    colors: {},
    options: DEFAULT_CHART_SPEC_OPTIONS,
  }
}

/**
 * A chart builder: pick a dataset, the dimension (category axis), an optional breakdown, one or
 * more measures with their aggregation, the chart type, the colours of the series (palette slots,
 * so they follow the user's palette) and options; the live preview updates as you go and every
 * change emits the new `ChartSpec` (`onChange`). "Show spec" reveals the spec as JSON. Controlled
 * with `value` or uncontrolled with `defaultValue`.
 */
export function ChartBuilder({
  datasets,
  value: valueProp,
  defaultValue,
  onChange,
  types = ["column", "bar", "line", "area", "pie", "table"],
  onSelect,
  locale = "en-US",
  labels: custom,
  className,
}: {
  datasets: BuilderDataset[]
  value?: ChartSpec
  defaultValue?: ChartSpec
  onChange?: (spec: ChartSpec) => void
  /** The chart types offered. */
  types?: BuilderChartType[]
  /** A click on a category of the preview. */
  onSelect?: (dimension: string, value: string) => void
  locale?: string
  labels?: Partial<ChartBuilderLabels>
  className?: string
}) {
  const labels = { ...CHART_BUILDER_LABELS, ...custom }
  const [own, setOwn] = React.useState<ChartSpec>(
    () => defaultValue ?? valueProp ?? defaultChartSpec(datasets[0])
  )
  const spec = valueProp ?? own
  const [showSpec, setShowSpec] = React.useState(false)
  const id = React.useId()
  const set = (patch: Partial<ChartSpec>) => {
    const next = { ...spec, ...patch }
    setOwn(next)
    onChange?.(next)
  }
  const setOption = (patch: Partial<ChartSpecOptions>) =>
    set({ options: { ...spec.options, ...patch } })
  const dataset = datasets.find((d) => d.key === spec.dataset) ?? datasets[0]
  const dims = dataset.fields.filter((f) => f.role === "dimension")
  const measures = dataset.fields.filter((f) => f.role === "measure")
  const { series } = chartSpecData(spec, dataset, labels)
  const cartesian = spec.type !== "pie" && spec.type !== "table"

  return (
    <div
      data-slot="chart-builder"
      className={cn("grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]", className)}
    >
      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <Row label={labels.dataset} htmlFor={`${id}-dataset`}>
          <NativeSelect
            id={`${id}-dataset`}
            className="w-full"
            value={spec.dataset}
            onChange={(e) => {
              const d = datasets.find((x) => x.key === e.target.value)
              if (d) set({ ...defaultChartSpec(d), type: spec.type })
            }}
          >
            {datasets.map((d) => (
              <NativeSelectOption key={d.key} value={d.key}>
                {d.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Row>
        <div className="flex flex-col gap-1.5">
          <span
            id={`${id}-type`}
            className="text-xs font-medium text-muted-foreground"
          >
            {labels.chartType}
          </span>
          <div
            role="radiogroup"
            aria-labelledby={`${id}-type`}
            className="grid grid-cols-3 gap-1"
          >
            {types.map((t) => {
              const Icon = TYPE_ICONS[t]
              return (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={spec.type === t}
                  onClick={() => set({ type: t })}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-md border px-2 py-2 text-xs text-muted-foreground outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring",
                    spec.type === t &&
                      "border-primary bg-muted font-medium text-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {labels.types[t]}
                </button>
              )
            })}
          </div>
        </div>
        <Row label={labels.dimension} htmlFor={`${id}-dim`}>
          <NativeSelect
            id={`${id}-dim`}
            className="w-full"
            value={spec.dimension}
            onChange={(e) =>
              set({
                dimension: e.target.value,
                breakdown:
                  spec.breakdown === e.target.value
                    ? undefined
                    : spec.breakdown,
              })
            }
          >
            {dims.map((f) => (
              <NativeSelectOption key={f.key} value={f.key}>
                {f.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Row>
        {spec.type !== "pie" && (
          <Row label={labels.breakdown} htmlFor={`${id}-bd`}>
            <NativeSelect
              id={`${id}-bd`}
              className="w-full"
              value={spec.breakdown ?? ""}
              onChange={(e) =>
                set({
                  breakdown: e.target.value || undefined,
                  measures: e.target.value
                    ? spec.measures.slice(0, 1)
                    : spec.measures,
                })
              }
            >
              <NativeSelectOption value="">{labels.none}</NativeSelectOption>
              {dims
                .filter((f) => f.key !== spec.dimension)
                .map((f) => (
                  <NativeSelectOption key={f.key} value={f.key}>
                    {f.label}
                  </NativeSelectOption>
                ))}
            </NativeSelect>
          </Row>
        )}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            {labels.measures}
          </span>
          {spec.measures.map((m, i) => (
            <div key={i} className="flex items-center gap-1">
              <NativeSelect
                size="sm"
                aria-label={`${labels.measures} ${i + 1}`}
                value={m.aggregate}
                onChange={(e) =>
                  set({
                    measures: spec.measures.map((x, j) =>
                      j === i
                        ? {
                            ...x,
                            aggregate: e.target.value as BuilderAggregate,
                          }
                        : x
                    ),
                  })
                }
              >
                {(Object.keys(labels.aggregates) as BuilderAggregate[]).map(
                  (a) => (
                    <NativeSelectOption key={a} value={a}>
                      {labels.aggregates[a]}
                    </NativeSelectOption>
                  )
                )}
              </NativeSelect>
              <NativeSelect
                size="sm"
                className="min-w-0 flex-1"
                aria-label={`${labels.measures} ${i + 1}`}
                value={m.field}
                onChange={(e) =>
                  set({
                    measures: spec.measures.map((x, j) =>
                      j === i ? { ...x, field: e.target.value } : x
                    ),
                  })
                }
              >
                {measures.map((f) => (
                  <NativeSelectOption key={f.key} value={f.key}>
                    {f.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              {spec.measures.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.removeMeasure}
                  onClick={() =>
                    set({ measures: spec.measures.filter((_, j) => j !== i) })
                  }
                >
                  <XIcon />
                </Button>
              )}
            </div>
          ))}
          {!spec.breakdown &&
            spec.type !== "pie" &&
            spec.measures.length < SERIES_LIMIT &&
            measures.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() =>
                  set({
                    measures: [
                      ...spec.measures,
                      {
                        field:
                          measures.find(
                            (f) => !spec.measures.some((m) => m.field === f.key)
                          )?.key ?? measures[0].key,
                        aggregate: "sum",
                      },
                    ],
                  })
                }
              >
                <PlusIcon data-icon="inline-start" />
                {labels.addMeasure}
              </Button>
            )}
        </div>
        {cartesian && series.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {labels.colors}
            </span>
            {series
              .filter((s) => s.key !== "__other")
              .map((s, i) => {
                const current = spec.colors[s.label] ?? i + 1
                return (
                  <div
                    key={s.key}
                    role="radiogroup"
                    aria-label={s.label}
                    className="flex items-center gap-2"
                  >
                    <span className="min-w-0 flex-1 truncate text-xs">
                      {s.label}
                    </span>
                    {Array.from({ length: SERIES_LIMIT }, (_, k) => k + 1).map(
                      (slot) => (
                        <button
                          key={slot}
                          type="button"
                          role="radio"
                          aria-checked={current === slot}
                          aria-label={fill(labels.colorSlot, {
                            series: s.label,
                            slot,
                          })}
                          onClick={() =>
                            set({ colors: { ...spec.colors, [s.label]: slot } })
                          }
                          className={cn(
                            "size-4 rounded-full ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            current === slot && "ring-2 ring-foreground"
                          )}
                          style={{ background: `var(--chart-${slot})` }}
                        />
                      )
                    )}
                  </div>
                )
              })}
          </div>
        )}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {labels.options}
          </span>
          {(
            [
              ["stacked", cartesian && spec.type !== "line"],
              ["legend", spec.type !== "table"],
              ["grid", cartesian],
              [
                "values",
                spec.type === "column" ||
                  spec.type === "bar" ||
                  spec.type === "line",
              ],
            ] as const
          )
            .filter(([, show]) => show)
            .map(([key]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-2 text-sm"
              >
                {labels[key]}
                <Switch
                  size="sm"
                  checked={spec.options[key]}
                  onCheckedChange={(checked) => setOption({ [key]: checked })}
                />
              </label>
            ))}
          <div className="grid grid-cols-2 gap-2">
            <Row label={labels.sort} htmlFor={`${id}-sort`}>
              <NativeSelect
                id={`${id}-sort`}
                size="sm"
                className="w-full"
                value={spec.options.sort}
                onChange={(e) =>
                  setOption({
                    sort: e.target.value as ChartSpecOptions["sort"],
                  })
                }
              >
                {(["none", "desc", "asc"] as const).map((s) => (
                  <NativeSelectOption key={s} value={s}>
                    {labels.sorts[s]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Row>
            <Row label={labels.limit} htmlFor={`${id}-limit`}>
              <Input
                id={`${id}-limit`}
                type="number"
                min={0}
                className="h-7"
                value={spec.options.limit}
                onChange={(e) =>
                  setOption({ limit: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </Row>
          </div>
          {(spec.type === "line" || spec.type === "area") && (
            <Row label={labels.curve} htmlFor={`${id}-curve`}>
              <NativeSelect
                id={`${id}-curve`}
                size="sm"
                className="w-full"
                value={spec.options.curve}
                onChange={(e) =>
                  setOption({
                    curve: e.target.value as ChartSpecOptions["curve"],
                  })
                }
              >
                {(["monotone", "linear"] as const).map((c) => (
                  <NativeSelectOption key={c} value={c}>
                    {labels.curves[c]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Row>
          )}
        </div>
        <Row label={labels.title} htmlFor={`${id}-title`}>
          <Input
            id={`${id}-title`}
            value={spec.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </Row>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            {labels.preview}
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={showSpec}
            onClick={() => setShowSpec((s) => !s)}
          >
            <BracesIcon data-icon="inline-start" />
            {showSpec ? labels.hideSpec : labels.showSpec}
          </Button>
        </div>
        <ChartSpecPreview
          spec={spec}
          datasets={datasets}
          onSelect={onSelect}
          locale={locale}
          labels={custom}
        />
        {showSpec && (
          <pre className="max-h-72 overflow-auto rounded-md border bg-muted/40 p-3 font-mono text-xs">
            {JSON.stringify(spec, null, 2)}
          </pre>
        )}
      </div>
    </div>
  )
}
