"use client"

import { CircleAlertIcon } from "lucide-react"
import { Pie, PieChart } from "recharts"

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
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** One slice of the donut. */
export interface DonutSlice {
  key: string
  label: string
  value: number
  /**
   * A CSS colour; defaults to `var(--chart-1)` … `var(--chart-5)` in order (never cycled). From
   * the sixth slice on, the fifth and the rest are folded into one grey "Other" slice.
   */
  color?: string
}

/** The texts of a donut chart card. */
export interface DonutChartCardLabels {
  /** Under the total in the centre. */
  total: string
  empty: string
  /** The slice that folds everything past the fourth when there are more than five. */
  other: string
  /** Announced while `loading`. */
  loading: string
  /** Accessible summary: `{title}`, `{total}`, `{slices}` (each "label value (share)"). */
  summary: string
}

export const DONUT_CHART_CARD_LABELS: DonutChartCardLabels = {
  total: "Total",
  empty: "No data",
  other: "Other",
  loading: "Loading chart",
  summary: "{title}: {total} in total. {slices}",
}

/**
 * A card with a donut chart of a part-to-whole split (five slices or fewer read best; fold the
 * rest into "Other"): the total in the centre and a legend with each slice's value and share. The
 * slices keep their colour by position in `data`, so pass them in a fixed order. `variant="pie"`
 * fills the centre.
 */
export function DonutChartCard({
  title,
  description,
  action,
  footer,
  data,
  total: fixedTotal,
  variant = "donut",
  formatValue: formatProp,
  locale = "en-US",
  loading = false,
  error,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: DonutSlice[]
  /** The centre figure; defaults to the sum of the slices. */
  total?: number
  variant?: "donut" | "pie"
  /** Formats values; by default a number in `locale`. */
  formatValue?: (value: number) => string
  /** Formats values and shares. */
  locale?: string
  /** Show a skeleton while the data loads. */
  loading?: boolean
  /** A message instead of the chart when the data failed to load. */
  error?: React.ReactNode
  labels?: Partial<DonutChartCardLabels>
  className?: string
}) {
  const labels = { ...DONUT_CHART_CARD_LABELS, ...custom }
  const formatValue =
    formatProp ?? ((value: number) => value.toLocaleString(locale ?? "en-US"))
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 1,
  })
  const sum = data.reduce((s, d) => s + d.value, 0)
  const total = fixedTotal ?? sum
  const parts: DonutSlice[] =
    data.length > 5
      ? [
          ...data.slice(0, 4),
          {
            key: "__other",
            label: labels.other,
            value: data.slice(4).reduce((s, d) => s + d.value, 0),
            color: "var(--muted-foreground)",
          },
        ]
      : data
  const slices = parts.map((d, i) => ({
    ...d,
    fill:
      d.color ?? (i < 5 ? `var(--chart-${i + 1})` : "var(--muted-foreground)"),
    share: sum ? d.value / sum : 0,
  }))
  const config = Object.fromEntries(
    slices.map((s) => [s.key, { label: s.label, color: s.fill }])
  ) satisfies ChartConfig
  const summary = labels.summary
    .replace("{title}", title)
    .replace("{total}", formatValue(total))
    .replace(
      "{slices}",
      slices
        .map(
          (s) =>
            `${s.label} ${formatValue(s.value)} (${percent.format(s.share)})`
        )
        .join(", ")
    )
  return (
    <Card data-slot="donut-chart-card" className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
        {loading ? (
          <div
            role="status"
            aria-label={labels.loading}
            className="h-44 w-full"
          >
            <Skeleton className="size-full" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex h-44 w-full items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground"
          >
            <CircleAlertIcon
              aria-hidden
              className="size-4 shrink-0 text-destructive"
            />
            <span>{error}</span>
          </div>
        ) : sum === 0 ? (
          <div className="flex h-44 w-full items-center justify-center text-sm text-muted-foreground">
            {labels.empty}
          </div>
        ) : (
          <>
            <div role="img" aria-label={summary} className="relative size-44">
              <ChartContainer
                aria-hidden
                config={config}
                className="aspect-square size-44"
              >
                <PieChart>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        nameKey="key"
                        hideLabel
                        formatter={(value, _, item) => (
                          <span className="flex w-full items-center gap-2">
                            <span
                              aria-hidden
                              className="size-2.5 shrink-0 rounded-[2px]"
                              style={{ background: item.payload.fill }}
                            />
                            <span className="text-muted-foreground">
                              {item.payload.label}
                            </span>
                            <span className="ml-auto font-mono font-medium tabular-nums">
                              {formatValue(Number(value))}
                            </span>
                          </span>
                        )}
                      />
                    }
                  />
                  <Pie
                    data={slices}
                    dataKey="value"
                    nameKey="key"
                    innerRadius={variant === "donut" ? "68%" : 0}
                    outerRadius="100%"
                    stroke="var(--card)"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </PieChart>
              </ChartContainer>
              {variant === "donut" && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-semibold tabular-nums">
                    {formatValue(total)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {labels.total}
                  </span>
                </div>
              )}
            </div>
            <ul className="flex w-full min-w-0 flex-1 flex-col gap-2 text-sm">
              {slices.map((s) => (
                <li key={s.key} className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-[2px]"
                    style={{ background: s.fill }}
                  />
                  <span className="min-w-0 flex-1 truncate">{s.label}</span>
                  <span className="tabular-nums">{formatValue(s.value)}</span>
                  <span className="w-14 text-right text-muted-foreground tabular-nums">
                    {percent.format(s.share)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardContent>
      {footer && (
        <CardFooter className={cn("text-sm text-muted-foreground")}>
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}
