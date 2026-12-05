"use client"

import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
export interface BarChartCardLabels {
  empty: string
  /** Accessible summary: `{title}`, `{bars}` (each "label value"). */
  summary: string
}

export const BAR_CHART_CARD_LABELS: BarChartCardLabels = {
  empty: "No data",
  summary: "{title}: {bars}",
}

/**
 * A card with a bar chart of one measure across categories. Horizontal by default (a bar list:
 * the category names read left-aligned, each bar carries its value at its end); `orientation=
 * "vertical"` draws columns. One colour for every bar, since the length carries the value; pass
 * the bars sorted.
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
  formatValue = (value) => value.toLocaleString("en"),
  labelWidth = 112,
  showValues = true,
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
  formatValue?: (value: number) => string
  /** Width of the category axis of horizontal bars, in pixels. */
  labelWidth?: number
  /** The value at the end of each horizontal bar. */
  showValues?: boolean
  labels?: Partial<BarChartCardLabels>
  className?: string
  /** Size of the chart; horizontal bars default to 2rem per bar. */
  chartClassName?: string
}) {
  const labels = { ...BAR_CHART_CARD_LABELS, ...custom }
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
    <Card data-slot="bar-chart-card" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-48 w-full items-center justify-center text-sm text-muted-foreground">
            {labels.empty}
          </div>
        ) : (
          <div role="img" aria-label={summary}>
            <ChartContainer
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
                        formatter={(value: unknown) =>
                          formatValue(Number(value))
                        }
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
                    interval={0}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={44}
                    tickFormatter={(value: number) => formatValue(value)}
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
          </div>
        )}
      </CardContent>
      {footer && (
        <CardFooter className="text-sm text-muted-foreground">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
