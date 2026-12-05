"use client"

import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** One bar: a category and its value. */
export interface BarDatum {
  key: string
  label: string
  value: number
}

/** The texts of a bar chart card. */
export interface BarChartCardLabels extends Partial<ChartCardLabels> {
  empty: string
  /** The category column of the table view. */
  category: string
  /** Accessible summary: `{title}`, `{bars}` (each "label value"). */
  summary: string
}

export const BAR_CHART_CARD_LABELS: BarChartCardLabels = {
  empty: "No data",
  category: "Category",
  summary: "{title}: {bars}",
}

/**
 * A card with a bar chart of one measure across categories. Horizontal by default (a bar list:
 * the category names read left-aligned, each bar carries its value at its end); `orientation=
 * "vertical"` draws columns. One colour for every bar, since the length carries the value; pass
 * the bars sorted. The header toggles to the data as a table; `loading` and `error` replace the
 * chart with a skeleton or a message.
 */
export function BarChartCard({
  title,
  description,
  action,
  footer,
  data,
  valueLabel = "Value",
  orientation = "horizontal",
  color = "var(--chart-1)",
  formatValue: formatProp,
  locale = "en-US",
  labelWidth = 112,
  showValues = true,
  loading = false,
  error,
  defaultView = "chart",
  labels: custom,
  className,
  chartClassName,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: BarDatum[]
  /** Name of the measure in the tooltip, e.g. "Requests". */
  valueLabel?: string
  orientation?: "horizontal" | "vertical"
  /** A CSS colour for the bars. */
  color?: string
  /** Formats values; by default a number in `locale`. */
  formatValue?: (value: number) => string
  /** Formats values (and compact axis ticks) when no `formatValue` is given. */
  locale?: string
  /** Width of the category axis of horizontal bars, in pixels. */
  labelWidth?: number
  /** The value at the end of each horizontal bar. */
  showValues?: boolean
  /** Show a skeleton while the data loads. */
  loading?: boolean
  /** A message instead of the chart when the data failed to load. */
  error?: React.ReactNode
  /** Open on the chart or on its data as a table. */
  defaultView?: "chart" | "table"
  labels?: Partial<BarChartCardLabels>
  className?: string
  /** Size of the chart; horizontal bars default to 2rem per bar. */
  chartClassName?: string
}) {
  const labels = { ...BAR_CHART_CARD_LABELS, ...custom }
  const formatValue =
    formatProp ?? ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const compact = new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
  const config = {
    value: { label: valueLabel, color },
  } satisfies ChartConfig
  const horizontal = orientation === "horizontal"
  const summary = labels.summary
    .replace("{title}", title)
    .replace(
      "{bars}",
      data.map((d) => `${d.label} ${formatValue(d.value)}`).join(", ")
    )
  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      empty={data.length === 0}
      loading={loading}
      error={error}
      defaultView={defaultView}
      labels={labels}
      className={className}
      table={{
        columns: [
          { key: "label", label: labels.category },
          {
            key: "value",
            label: valueLabel,
            numeric: true,
            format: (v) => formatValue(Number(v)),
          },
        ],
        rows: data as unknown as Record<string, unknown>[],
      }}
    >
      <ChartContainer
        aria-hidden
        config={config}
        className={cn(
          "aspect-auto w-full",
          !horizontal && "h-64",
          chartClassName
        )}
        style={
          horizontal && !chartClassName
            ? { height: data.length * 32 + 8 }
            : undefined
        }
      >
        {horizontal ? (
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 0, right: showValues ? 56 : 8 }}
            barCategoryGap={4}
          >
            <XAxis type="number" dataKey="value" hide />
            <YAxis
              type="category"
              dataKey="label"
              tickLine={false}
              axisLine={false}
              width={labelWidth}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">
                        {valueLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatValue(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Bar
              dataKey="value"
              fill="var(--color-value)"
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
            >
              {showValues && (
                <LabelList
                  dataKey="value"
                  position="right"
                  offset={8}
                  className="fill-foreground tabular-nums"
                  formatter={(value: unknown) => formatValue(Number(value))}
                />
              )}
            </Bar>
          </BarChart>
        ) : (
          <BarChart data={data} margin={{ left: 0, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval="preserveStartEnd"
              minTickGap={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(value: number) => compact.format(value)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">
                        {valueLabel}
                      </span>
                      <span className="font-mono font-medium tabular-nums">
                        {formatValue(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Bar
              dataKey="value"
              fill="var(--color-value)"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        )}
      </ChartContainer>
    </ChartCard>
  )
}
