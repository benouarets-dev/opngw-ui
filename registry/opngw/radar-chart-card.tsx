"use client"

import * as React from "react"
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from "recharts"

import {
  ChartCard,
  type ChartCardLabels,
  ChartLegend,
} from "@/components/opngw/chart-card"
import {
  type ChartSeries,
  fill,
  numberFormat,
  withColors,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

/** The texts of the radar chart. */
export interface RadarChartCardLabels extends Partial<ChartCardLabels> {
  /** Accessible summary: `{title}`, `{series}`, `{axes}`. */
  summary: string
  axis: string
}

export const RADAR_CHART_CARD_LABELS: RadarChartCardLabels = {
  summary: "{title}: {series} compared on {axes}",
  axis: "Dimension",
}

/**
 * A radar (spider) chart: a few series compared on the same five to eight dimensions of one
 * scale (scores 0–100, ratings). `variant="filled"` shades each polygon lightly, `"lines"`
 * draws outlines only (best for three or more series); `grid` is a polygon or circles. Hover a
 * dimension for all values, hide series through the legend. Prefer bars when exact comparison
 * matters; the radar shows the profile.
 */
export function RadarChartCard({
  title,
  description,
  action,
  footer,
  data,
  axisKey,
  series: seriesProp,
  variant = "filled",
  grid = "polygon",
  showDots = false,
  domain = [0, 100],
  locale = "en-US",
  formatValue,
  height = 300,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  /** One row per dimension. */
  data: Record<string, string | number>[]
  axisKey: string
  series: ChartSeries[]
  variant?: "filled" | "lines"
  grid?: "polygon" | "circle"
  showDots?: boolean
  domain?: [number, number]
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<RadarChartCardLabels>
  className?: string
}) {
  const labels = { ...RADAR_CHART_CARD_LABELS, ...custom }
  const number = numberFormat(locale)
  const format = formatValue ?? ((v: number) => number.format(v))
  const [hidden, setHidden] = React.useState<string[]>([])
  const series = withColors(seriesProp) as (ChartSeries & { color: string })[]
  const config = Object.fromEntries(
    series.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const summary = fill(labels.summary, {
    title,
    series: series.map((s) => s.label).join(", "),
    axes: data.map((d) => String(d[axisKey])).join(", "),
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
          { key: axisKey, label: labels.axis },
          ...series.map((s) => ({
            key: s.key,
            label: s.label,
            numeric: true,
            format: (v: unknown) => format(Number(v)),
          })),
        ],
        rows: data,
      }}
      legend={
        series.length > 1 ? (
          <ChartLegend
            items={series.map((s) => ({
              key: s.key,
              label: s.label,
              color: s.color,
              marker: variant === "lines" ? "line" : "square",
            }))}
            hidden={hidden}
            onToggle={(key) =>
              setHidden((h) =>
                h.includes(key) ? h.filter((k) => k !== key) : [...h, key]
              )
            }
            labels={labels}
          />
        ) : undefined
      }
    >
      <ChartContainer
        config={config}
        className="mx-auto aspect-auto w-full"
        style={{ height }}
      >
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid gridType={grid} />
          <PolarAngleAxis
            dataKey={axisKey}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <PolarRadiusAxis domain={domain} tick={false} axisLine={false} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value, name) => (
                  <span className="flex w-full items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span
                        aria-hidden
                        className="size-2.5 rounded-[2px]"
                        style={{ background: config[String(name)]?.color }}
                      />
                      {config[String(name)]?.label}
                    </span>
                    <span className="font-mono font-medium text-foreground tabular-nums">
                      {format(Number(value))}
                    </span>
                  </span>
                )}
              />
            }
          />
          {series
            .filter((s) => !hidden.includes(s.key))
            .map((s) => (
              <Radar
                key={s.key}
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={2}
                fill={s.color}
                fillOpacity={variant === "filled" ? 0.16 : 0}
                dot={
                  showDots
                    ? {
                        r: 3,
                        fill: s.color,
                        stroke: "var(--card)",
                        strokeWidth: 2,
                      }
                    : false
                }
                isAnimationActive={false}
              />
            ))}
        </RadarChart>
      </ChartContainer>
    </ChartCard>
  )
}
