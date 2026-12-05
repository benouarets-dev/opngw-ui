"use client"

import * as React from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  ReferenceLine,
  Scatter,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  type ChartSeries,
  compactNumber,
  DIVERGING,
  fill,
  OTHER_COLOR,
  percentFormat,
  withColors,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** A row of a multi-series bar chart: the category in `categoryKey`, one number per series. */
export type MultiBarRow = Record<string, string | number | null>

/** How the series of a category share its bar. */
export type MultiBarMode = "stacked" | "grouped" | "percent"

/** The texts of the bar charts. */
export interface MultiBarChartLabels extends Partial<ChartCardLabels> {
  /** Accessible summary: `{title}`, `{series}`, `{categories}`, `{mode}`. */
  summary: string
  modes: Record<MultiBarMode, string>
  total: string
  category: string
  /** Diverging summary: `{title}`, `{bars}`. */
  divergingSummary: string
  value: string
  target: string
  /** Target summary: `{title}`, `{bars}` ("label value of target"). */
  targetSummary: string
  /** One bar of the target summary: `{label}`, `{value}`, `{target}`. */
  targetBar: string
  above: string
  below: string
}

export const MULTI_BAR_CHART_LABELS: MultiBarChartLabels = {
  summary: "{title}: {mode} bars of {series} across {categories}",
  modes: { stacked: "stacked", grouped: "grouped", percent: "100% stacked" },
  total: "Total",
  category: "Category",
  divergingSummary: "{title}: {bars}",
  value: "Value",
  target: "Target",
  targetSummary: "{title}: {bars}",
  targetBar: "{label} {value} of {target}",
  above: "On or above target",
  below: "Below target",
}

const tooltipRow = (label: React.ReactNode, value: string, color?: string) => (
  <span className="flex w-full items-center justify-between gap-4">
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      {color && (
        <span
          aria-hidden
          className="size-2.5 shrink-0 rounded-[2px]"
          style={{ background: color }}
        />
      )}
      {label}
    </span>
    <span className="font-mono font-medium text-foreground tabular-nums">
      {value}
    </span>
  </span>
)

/**
 * Bars of several series per category: `stacked` (parts add up to the whole), `grouped` (side
 * by side to compare the series) or `percent` (100% stacked, the share of each series), as
 * columns or horizontal bars. Series take the palette in their order and keep their colour when
 * others are hidden through the legend; up to five series (fold the rest into "Other" with
 * `foldOther`). Stacked segments are separated by a 2px surface gap, only the outer end is
 * rounded. With "view as table" the rows show as a table.
 */
export function MultiBarChart({
  title,
  description,
  action,
  footer,
  data,
  categoryKey,
  series: seriesProp,
  mode = "stacked",
  orientation = "vertical",
  showTotals = false,
  locale = "en-US",
  formatValue,
  height = 288,
  hidden: hiddenProp,
  onHiddenChange,
  onSelect,
  selected,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: MultiBarRow[]
  /** The key of the category in the rows. */
  categoryKey: string
  /** In importance order, at most five. */
  series: ChartSeries[]
  mode?: MultiBarMode
  orientation?: "vertical" | "horizontal"
  /** The total of each stack at its end (stacked mode). */
  showTotals?: boolean
  locale?: string
  formatValue?: (value: number) => string
  /** Height of the plot in pixels (columns) or per category × 36 (horizontal) when omitted. */
  height?: number
  /** Series keys hidden through the legend (controlled). */
  hidden?: string[]
  onHiddenChange?: (hidden: string[]) => void
  /** Clicking a category calls this with its value (cross-filtering). */
  onSelect?: (category: string) => void
  /** The selected category; the others are dimmed. */
  selected?: string | null
  bare?: boolean
  labels?: Partial<MultiBarChartLabels>
  className?: string
}) {
  const labels = { ...MULTI_BAR_CHART_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const percent = percentFormat(locale)
  const [hiddenState, setHiddenState] = React.useState<string[]>([])
  const hidden = hiddenProp ?? hiddenState
  const series = withColors(seriesProp)
  const visible = series.filter((s) => !hidden.includes(s.key))
  const horizontal = orientation === "horizontal"
  const stacked = mode !== "grouped"
  const config = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const rows: MultiBarRow[] = data.map((row) => ({
    ...row,
    __total: visible.reduce((sum, s) => sum + (Number(row[s.key]) || 0), 0),
  }))
  const toggle = (key: string) => {
    const next = hidden.includes(key)
      ? hidden.filter((k) => k !== key)
      : [...hidden, key]
    setHiddenState(next)
    onHiddenChange?.(next)
  }
  const summary = fill(labels.summary, {
    title,
    mode: labels.modes[mode],
    series: visible.map((s) => s.label).join(", "),
    categories: data.map((d) => String(d[categoryKey])).join(", "),
  })
  const table = {
    columns: [
      { key: categoryKey, label: labels.category },
      ...series.map((s) => ({
        key: s.key,
        label: s.label,
        numeric: true,
        format: (v: unknown) => (v == null ? "–" : format(Number(v))),
      })),
      {
        key: "__total",
        label: labels.total,
        numeric: true,
        format: (v: unknown) => format(Number(v)),
      },
    ],
    rows,
  }
  const valueTick = (v: number) => (mode === "percent" ? percent(v) : format(v))
  const categoryAxis = horizontal ? (
    <YAxis
      type="category"
      dataKey={categoryKey}
      tickLine={false}
      axisLine={false}
      width={96}
      tickMargin={8}
    />
  ) : (
    <XAxis
      dataKey={categoryKey}
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      minTickGap={8}
    />
  )
  const valueAxis = horizontal ? (
    <XAxis
      type="number"
      tickLine={false}
      axisLine={false}
      tickFormatter={valueTick}
    />
  ) : (
    <YAxis
      tickLine={false}
      axisLine={false}
      width={48}
      tickFormatter={valueTick}
    />
  )
  const plotHeight = horizontal ? Math.max(160, data.length * 36 + 32) : height
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      table={table}
      bare={bare}
      labels={labels}
      className={className}
      empty={data.length === 0}
      legend={
        series.length > 1 ? (
          <ChartLegend
            items={series.map((s) => ({
              key: s.key,
              label: s.label,
              color: s.color,
            }))}
            hidden={hidden}
            onToggle={toggle}
            labels={labels}
          />
        ) : undefined
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height: plotHeight }}
      >
        <BarChart
          data={rows}
          layout={horizontal ? "vertical" : "horizontal"}
          stackOffset={mode === "percent" ? "expand" : undefined}
          margin={{
            left: 0,
            right: showTotals && horizontal ? 48 : 8,
            top: 16,
          }}
          barCategoryGap={mode === "grouped" ? "20%" : "28%"}
          barGap={2}
          onClick={(state) => {
            const label = (state as { activeLabel?: string | number })
              ?.activeLabel
            if (onSelect && label !== undefined) onSelect(String(label))
          }}
          className={cn(onSelect && "cursor-pointer")}
        >
          <CartesianGrid vertical={horizontal} horizontal={!horizontal} />
          {categoryAxis}
          {valueAxis}
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={
              <ChartTooltipContent
                formatter={(value, name, item) =>
                  tooltipRow(
                    config[String(name)]?.label ?? name,
                    mode === "percent"
                      ? `${format(Number(value))} · ${percent(
                          Number(value) /
                            (Number(
                              (item.payload as Record<string, unknown>).__total
                            ) || 1)
                        )}`
                      : format(Number(value)),
                    config[String(name)]?.color
                  )
                }
              />
            }
          />
          {visible.map((s, i) => {
            const last = i === visible.length - 1
            const radius: [number, number, number, number] =
              !stacked || last
                ? horizontal
                  ? [0, 4, 4, 0]
                  : [4, 4, 0, 0]
                : [0, 0, 0, 0]
            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                stackId={stacked ? "stack" : undefined}
                fill={s.color}
                radius={radius}
                stroke={stacked ? "var(--card)" : undefined}
                strokeWidth={stacked ? 1 : 0}
                isAnimationActive={false}
              >
                {selected != null &&
                  rows.map((row) => (
                    <Cell
                      key={String(row[categoryKey])}
                      fillOpacity={
                        String(row[categoryKey]) === selected ? 1 : 0.3
                      }
                    />
                  ))}
                {showTotals && mode === "stacked" && last && (
                  <LabelList
                    dataKey="__total"
                    content={(props) => {
                      const x = Number(props.x)
                      const y = Number(props.y)
                      const width = Number(props.width)
                      const height = Number(props.height)
                      const text = format(Number(props.value))
                      // Columns narrower than their total (a phone) drop it rather than overlap
                      // the neighbours; the tooltip and the table view still carry it.
                      if (!horizontal && width + 8 < text.length * 6.5)
                        return null
                      return (
                        <text
                          x={horizontal ? x + width + 6 : x + width / 2}
                          y={horizontal ? y + height / 2 : y - 6}
                          textAnchor={horizontal ? "start" : "middle"}
                          dominantBaseline={horizontal ? "central" : "auto"}
                          className="fill-muted-foreground text-xs tabular-nums"
                        >
                          {text}
                        </text>
                      )
                    }}
                  />
                )}
              </Bar>
            )
          })}
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}

/** One bar of a diverging chart: a signed value. */
export interface DivergingBarDatum {
  key: string
  label: string
  value: number
}

/**
 * Horizontal bars that grow left or right of zero (change against last period, net sentiment,
 * budget variance): positive values in the first diverging hue, negative ones in the second,
 * the zero line in neutral ink, each value at the bar's end. Pass the bars sorted.
 */
export function DivergingBarChart({
  title,
  description,
  action,
  footer,
  data,
  valueLabel,
  locale = "en-US",
  formatValue,
  positiveColor = DIVERGING.positive,
  negativeColor = DIVERGING.negative,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: DivergingBarDatum[]
  valueLabel?: string
  locale?: string
  formatValue?: (value: number) => string
  positiveColor?: string
  negativeColor?: string
  bare?: boolean
  labels?: Partial<MultiBarChartLabels>
  className?: string
}) {
  const labels = { ...MULTI_BAR_CHART_LABELS, ...custom }
  const format =
    formatValue ??
    ((v: number) =>
      new Intl.NumberFormat(locale ?? "en-US", {
        maximumFractionDigits: 1,
        signDisplay: "exceptZero",
      }).format(v))
  const name = valueLabel ?? labels.value
  const config = {
    value: { label: name, color: positiveColor },
  } satisfies ChartConfig
  const extent = Math.max(1, ...data.map((d) => Math.abs(d.value)))
  const summary = fill(labels.divergingSummary, {
    title,
    bars: data.map((d) => `${d.label} ${format(d.value)}`).join(", "),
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
      empty={data.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.category },
          {
            key: "value",
            label: name,
            numeric: true,
            format: (v) => format(Number(v)),
          },
        ],
        rows: data as unknown as Record<string, unknown>[],
      }}
      legend={
        <ChartLegend
          items={[
            { key: "pos", label: labels.above, color: positiveColor },
            { key: "neg", label: labels.below, color: negativeColor },
          ]}
          labels={labels}
        />
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height: data.length * 36 + 16 }}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 0, right: 48 }}
          barCategoryGap={6}
        >
          <XAxis type="number" hide domain={[-extent * 1.15, extent * 1.15]} />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            width={104}
            tickMargin={8}
          />
          <ReferenceLine x={0} stroke="var(--muted-foreground)" />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={
              <ChartTooltipContent
                hideIndicator
                formatter={(value) => tooltipRow(name, format(Number(value)))}
              />
            }
          />
          <Bar dataKey="value" radius={4} isAnimationActive={false}>
            {data.map((d) => (
              <Cell
                key={d.key}
                fill={d.value >= 0 ? positiveColor : negativeColor}
              />
            ))}
            <LabelList
              dataKey="value"
              position="right"
              offset={8}
              className="fill-foreground text-xs tabular-nums"
              formatter={(v: unknown) => format(Number(v))}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
    </ChartCard>
  )
}

/** One bar against a target. */
export interface TargetBarDatum {
  key: string
  label: string
  value: number
  target: number
}

/** The tick that marks a target across a column. */
function TargetTick(props: { cx?: number; cy?: number }) {
  const { cx = 0, cy = 0 } = props
  return (
    <line
      x1={cx - 14}
      x2={cx + 14}
      y1={cy}
      y2={cy}
      stroke="var(--foreground)"
      strokeWidth={2}
      strokeLinecap="round"
    />
  )
}

/**
 * Columns with a target tick each: the column is the actual value, the dark tick the target.
 * `highlight` colours columns below their target in the second hue so misses stand out
 * (with a legend; identity never by colour alone, the table view lists both numbers).
 */
export function TargetBarChart({
  title,
  description,
  action,
  footer,
  data,
  valueLabel,
  targetLabel,
  locale = "en-US",
  formatValue,
  highlight = false,
  lowerIsBetter = false,
  height = 256,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: TargetBarDatum[]
  valueLabel?: string
  targetLabel?: string
  locale?: string
  formatValue?: (value: number) => string
  /** Colour misses in the second hue. */
  highlight?: boolean
  /** Below target is good (backlog, latency). */
  lowerIsBetter?: boolean
  height?: number
  bare?: boolean
  labels?: Partial<MultiBarChartLabels>
  className?: string
}) {
  const labels = { ...MULTI_BAR_CHART_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const name = valueLabel ?? labels.value
  const tName = targetLabel ?? labels.target
  const config = {
    value: { label: name, color: "var(--chart-1)" },
    target: { label: tName, color: "var(--foreground)" },
  } satisfies ChartConfig
  const met = (d: TargetBarDatum) =>
    lowerIsBetter ? d.value <= d.target : d.value >= d.target
  const summary = fill(labels.targetSummary, {
    title,
    bars: data
      .map((d) =>
        fill(labels.targetBar, {
          label: d.label,
          value: format(d.value),
          target: format(d.target),
        })
      )
      .join(", "),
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
      empty={data.length === 0}
      table={{
        columns: [
          { key: "label", label: labels.category },
          {
            key: "value",
            label: name,
            numeric: true,
            format: (v) => format(Number(v)),
          },
          {
            key: "target",
            label: tName,
            numeric: true,
            format: (v) => format(Number(v)),
          },
        ],
        rows: data as unknown as Record<string, unknown>[],
      }}
      legend={
        <ChartLegend
          items={[
            ...(highlight
              ? [
                  { key: "met", label: labels.above, color: "var(--chart-1)" },
                  { key: "miss", label: labels.below, color: "var(--chart-2)" },
                ]
              : [{ key: "value", label: name, color: "var(--chart-1)" }]),
            {
              key: "target",
              label: tName,
              color: "var(--foreground)",
              marker: "line" as const,
            },
          ]}
          labels={labels}
        />
      }
    >
      <ChartContainer
        config={config}
        className="aspect-auto w-full"
        style={{ height }}
      >
        <ComposedChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tickFormatter={(v: number) => format(v)}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={
              <ChartTooltipContent
                formatter={(value, key) =>
                  tooltipRow(
                    key === "target" ? tName : name,
                    format(Number(value)),
                    key === "target" ? undefined : "var(--chart-1)"
                  )
                }
              />
            }
          />
          <Bar
            dataKey="value"
            radius={[4, 4, 0, 0]}
            maxBarSize={56}
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell
                key={d.key}
                fill={
                  highlight && !met(d) ? "var(--chart-2)" : "var(--chart-1)"
                }
              />
            ))}
          </Bar>
          <Scatter
            dataKey="target"
            shape={<TargetTick />}
            isAnimationActive={false}
            fill={OTHER_COLOR}
          />
        </ComposedChart>
      </ChartContainer>
    </ChartCard>
  )
}
