"use client"

import { ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { Cell, Label, Pie, PieChart } from "recharts"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import {
  compactNumber,
  fill,
  OTHER_COLOR,
  percentFormat,
  SERIES_LIMIT,
  seriesColor,
} from "@/components/opngw/chart-kit"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { cn } from "@/lib/utils"

/** A slice; with `children` it can be opened. */
export interface PieNode {
  key: string
  label: string
  /** Leaf value; parents sum their children. */
  value?: number
  children?: PieNode[]
}

/** The texts of the drill-down pie. */
export interface DrilldownPieLabels extends Partial<ChartCardLabels> {
  all: string
  other: string
  total: string
  share: string
  segment: string
  value: string
  /** Hint on a slice that opens: `{label}`. */
  open: string
  /** Accessible summary: `{title}`, `{level}`, `{slices}`. */
  summary: string
  breadcrumb: string
}

export const DRILLDOWN_PIE_LABELS: DrilldownPieLabels = {
  all: "All",
  other: "Other",
  total: "Total",
  share: "Share",
  segment: "Segment",
  value: "Value",
  open: "Open {label}",
  summary: "{title}, {level}: {slices}",
  breadcrumb: "Drill-down path",
}

const sum = (n: PieNode): number =>
  n.children ? n.children.reduce((s, c) => s + sum(c), 0) : (n.value ?? 0)

/**
 * A donut (or pie) whose slices open into their parts: click a region to see its countries,
 * go back through the breadcrumb. At most five slices per level (the rest fold into "Other"),
 * coloured in the palette's order per level; the total sits in the hole, each legend entry
 * carries its share. Slices and legend entries are buttons (keyboard), `onPathChange` reports
 * the opened path (cross-filtering).
 */
export function DrilldownPie({
  title,
  description,
  action,
  footer,
  data,
  path: pathProp,
  defaultPath = [],
  onPathChange,
  variant = "donut",
  locale = "en-US",
  formatValue,
  height = 240,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  data: PieNode[]
  /** Keys of the opened slices from the top (controlled). */
  path?: string[]
  defaultPath?: string[]
  onPathChange?: (path: string[]) => void
  variant?: "donut" | "pie"
  locale?: string
  formatValue?: (value: number) => string
  height?: number
  bare?: boolean
  labels?: Partial<DrilldownPieLabels>
  className?: string
}) {
  const labels = { ...DRILLDOWN_PIE_LABELS, ...custom }
  const format = formatValue ?? compactNumber(locale)
  const percent = percentFormat(locale, 1)
  const [pathState, setPathState] = React.useState(defaultPath)
  const path = pathProp ?? pathState
  const go = (next: string[]) => {
    setPathState(next)
    onPathChange?.(next)
  }
  // Walk the path; stop at the first key that does not exist.
  const trail: PieNode[] = []
  let level = data
  for (const key of path) {
    const node = level.find((n) => n.key === key)
    if (!node?.children) break
    trail.push(node)
    level = node.children
  }
  const sorted = [...level].sort((a, b) => sum(b) - sum(a))
  const shown =
    sorted.length > SERIES_LIMIT
      ? [
          ...sorted.slice(0, SERIES_LIMIT - 1),
          {
            key: "__other",
            label: labels.other,
            value: sorted
              .slice(SERIES_LIMIT - 1)
              .reduce((s, n) => s + sum(n), 0),
          } as PieNode,
        ]
      : sorted
  const total = shown.reduce((s, n) => s + sum(n), 0)
  const slices = shown.map((n, i) => ({
    key: n.key,
    label: n.label,
    value: sum(n),
    share: total ? sum(n) / total : 0,
    color: n.key === "__other" ? OTHER_COLOR : seriesColor(i),
    node: n,
  }))
  const config = Object.fromEntries(
    slices.map((s) => [s.key, { label: s.label, color: s.color }])
  ) satisfies ChartConfig
  const open = (n: PieNode) => {
    if (n.children?.length) go([...trail.map((t) => t.key), n.key])
  }
  const levelName = trail.length
    ? trail.map((t) => t.label).join(" › ")
    : labels.all
  const summary = fill(labels.summary, {
    title,
    level: levelName,
    slices: slices.map((s) => `${s.label} ${percent(s.share)}`).join(", "),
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
      empty={total === 0}
      table={{
        columns: [
          { key: "label", label: labels.segment },
          {
            key: "value",
            label: labels.value,
            numeric: true,
            format: (v) => format(Number(v)),
          },
          {
            key: "share",
            label: labels.share,
            numeric: true,
            format: (v) => percent(Number(v)),
          },
        ],
        rows: slices,
      }}
      legend={
        <nav aria-label={labels.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-1 text-xs">
            {[{ key: "", label: labels.all }, ...trail].map((t, i, all) => (
              <li
                key={t.key || "root"}
                className="inline-flex items-center gap-1"
              >
                {i > 0 && (
                  <ChevronRightIcon
                    aria-hidden
                    className="size-3 text-muted-foreground"
                  />
                )}
                {i === all.length - 1 ? (
                  <span aria-current="page" className="font-medium">
                    {t.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => go(trail.slice(0, i).map((n) => n.key))}
                    className="rounded-sm text-muted-foreground underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t.label}
                  </button>
                )}
              </li>
            ))}
          </ol>
        </nav>
      }
    >
      <div className="@container">
        <div className="flex flex-col items-center gap-4 @md:flex-row">
          <ChartContainer
            config={config}
            className="aspect-square w-full max-w-60 min-w-0"
            style={{ height }}
          >
            <PieChart>
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideLabel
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
                          {format(Number(value))} ·{" "}
                          {percent(Number(value) / (total || 1))}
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
                innerRadius={variant === "donut" ? "62%" : 0}
                outerRadius="96%"
                paddingAngle={slices.length > 1 ? 1 : 0}
                stroke="var(--card)"
                strokeWidth={2}
                isAnimationActive={false}
                onClick={(_, index) => open(slices[index].node)}
              >
                {slices.map((s) => (
                  <Cell
                    key={s.key}
                    fill={s.color}
                    className={cn(s.node.children?.length && "cursor-pointer")}
                  />
                ))}
                {variant === "donut" && (
                  <Label
                    content={({ viewBox }) => {
                      const box = viewBox as { cx?: number; cy?: number }
                      if (box?.cx === undefined) return null
                      return (
                        <text
                          x={box.cx}
                          y={box.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={box.cx}
                            y={(box.cy ?? 0) - 6}
                            className="fill-foreground text-lg font-semibold tabular-nums"
                          >
                            {format(total)}
                          </tspan>
                          <tspan
                            x={box.cx}
                            y={(box.cy ?? 0) + 14}
                            className="fill-muted-foreground text-xs"
                          >
                            {labels.total}
                          </tspan>
                        </text>
                      )
                    }}
                  />
                )}
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="flex w-full min-w-0 flex-col gap-1 text-sm @md:min-w-60 @md:flex-1 @md:basis-0">
            {slices.map((s) => {
              const can = !!s.node.children?.length
              const inner = (
                <>
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-[2px]"
                    style={{ background: s.color }}
                  />
                  <span className="min-w-0 flex-1 truncate text-left">
                    {s.label}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {percent(s.share)}
                  </span>
                  <span className="min-w-14 text-right font-mono whitespace-nowrap tabular-nums">
                    {format(s.value)}
                  </span>
                  {can && (
                    <ChevronRightIcon
                      aria-hidden
                      className="size-3.5 text-muted-foreground"
                    />
                  )}
                </>
              )
              return (
                <li key={s.key}>
                  {can ? (
                    <button
                      type="button"
                      onClick={() => open(s.node)}
                      aria-label={fill(labels.open, { label: s.label })}
                      className="flex w-full items-center gap-2 rounded-md px-2 py-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {inner}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 px-2 py-1">
                      {inner}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </ChartCard>
  )
}
