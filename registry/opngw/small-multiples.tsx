"use client"

import * as React from "react"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import { fill, numberFormat, seriesColor } from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** One panel of small multiples: a name and its values over the shared x labels. */
export interface SmallMultiplePanel {
  key: string
  label: string
  values: (number | null)[]
  /** Formats this panel's values (panels with their own units). */
  format?: (value: number) => string
  /** A note under the panel title, e.g. its unit. */
  unit?: string
}

/** The texts of the small multiples. */
export interface SmallMultiplesLabels extends Partial<ChartCardLabels> {
  /** Accessible summary: `{title}`, `{count}`, `{panels}`. */
  summary: string
  /** Per panel: `{label}`, `{last}`, `{min}`, `{max}`. */
  panel: string
  period: string
  sharedScale: string
}

export const SMALL_MULTIPLES_LABELS: SmallMultiplesLabels = {
  summary: "{title}: {count} panels; {panels}",
  panel: "{label} last {last}, min {min}, max {max}",
  period: "Period",
  sharedScale: "Shared scale",
}

const PW = 200
const PH = 72

/**
 * Small multiples: one small chart per series in a grid, all with the same x positions and,
 * with `sharedScale`, the same y scale, so shapes compare honestly (instead of a spaghetti
 * line chart or a dual axis). `kind` is line, area or bars; hovering any panel moves a synced
 * crosshair through all panels and shows each value; `columns` sets the grid when the chart is wide (by its own width, not the screen's).
 * Panels with different units turn `sharedScale` off and pass their own `format`.
 */
export function SmallMultiples({
  title,
  description,
  action,
  footer,
  panels,
  x,
  kind = "area",
  sharedScale = true,
  columns = 3,
  colorBy = "single",
  locale = "en-US",
  formatValue,
  highlight,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  panels: SmallMultiplePanel[]
  /** Labels of the x positions (dates), as long as the values. */
  x: string[]
  kind?: "line" | "area" | "bar"
  sharedScale?: boolean
  columns?: 2 | 3 | 4 | 6
  /** One hue for all panels, or a palette colour each (≤ 5 panels). */
  colorBy?: "single" | "series"
  locale?: string
  formatValue?: (value: number) => string
  /** Keys of panels to emphasise (the others in neutral ink). */
  highlight?: string[]
  bare?: boolean
  labels?: Partial<SmallMultiplesLabels>
  className?: string
}) {
  const labels = { ...SMALL_MULTIPLES_LABELS, ...custom }
  const number = numberFormat(locale)
  const fmt = formatValue ?? ((v: number) => number.format(v))
  const [index, setIndex] = React.useState<number | null>(null)
  const measured = (p: SmallMultiplePanel) =>
    p.values.filter((v): v is number => v !== null)
  const all = panels.flatMap(measured)
  const gMin = Math.min(0, ...all)
  const gMax = Math.max(...all)
  const n = x.length
  const xs = (i: number) => (n > 1 ? (i / (n - 1)) * PW : PW / 2)
  const panelText = (p: SmallMultiplePanel) => {
    const f = p.format ?? fmt
    const m = measured(p)
    return fill(labels.panel, {
      label: p.label,
      last: m.length ? f(m.at(-1)!) : "–",
      min: m.length ? f(Math.min(...m)) : "–",
      max: m.length ? f(Math.max(...m)) : "–",
    })
  }
  const summary = fill(labels.summary, {
    title,
    count: panels.length,
    panels: panels.map(panelText).join("; "),
  })
  const grid = {
    2: "@md/multiples:grid-cols-2",
    3: "@md/multiples:grid-cols-2 @3xl/multiples:grid-cols-3",
    4: "@md/multiples:grid-cols-2 @4xl/multiples:grid-cols-4",
    6: "@md/multiples:grid-cols-3 @5xl/multiples:grid-cols-6",
  }[columns]
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const share = (e.clientX - box.left) / box.width
    setIndex(Math.max(0, Math.min(n - 1, Math.round(share * (n - 1)))))
  }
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
      empty={panels.length === 0}
      table={{
        columns: [
          { key: "x", label: labels.period },
          ...panels.map((p) => ({
            key: p.key,
            label: p.label,
            numeric: true,
            format: (v: unknown) =>
              typeof v === "number" ? (p.format ?? fmt)(v) : "–",
          })),
        ],
        rows: x.map((label, i) => ({
          x: label,
          ...Object.fromEntries(panels.map((p) => [p.key, p.values[i]])),
        })),
      }}
    >
      <div className="@container/multiples">
        <div
          className={cn("grid grid-cols-1 gap-4", grid)}
          onPointerLeave={() => setIndex(null)}
        >
          {panels.map((p, k) => {
            const m = measured(p)
            const lo = sharedScale ? gMin : Math.min(0, ...m)
            const hi = sharedScale ? gMax : Math.max(...m)
            const ys = (v: number) =>
              PH - 4 - ((v - lo) / (hi - lo || 1)) * (PH - 8)
            const f = p.format ?? fmt
            const dim = highlight?.length && !highlight.includes(p.key)
            const color = dim
              ? "var(--muted-foreground)"
              : colorBy === "series"
                ? seriesColor(k)
                : "var(--chart-1)"
            const pts = p.values.map((v, i) =>
              v === null ? null : ([xs(i), ys(v)] as const)
            )
            const runs: (readonly [number, number])[][] = []
            let run: (readonly [number, number])[] = []
            for (const pt of pts) {
              if (pt) run.push(pt)
              else if (run.length) {
                runs.push(run)
                run = []
              }
            }
            if (run.length) runs.push(run)
            const current = index !== null ? p.values[index] : m.at(-1)
            return (
              <figure
                key={p.key}
                className="flex min-w-0 flex-col gap-1"
                aria-label={panelText(p)}
              >
                <figcaption className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium">
                    {p.label}
                    {p.unit && (
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        {p.unit}
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-sm tabular-nums">
                    {current === null || current === undefined
                      ? "–"
                      : f(current)}
                  </span>
                </figcaption>
                <svg
                  viewBox={`0 0 ${PW} ${PH}`}
                  preserveAspectRatio="none"
                  className="h-20 w-full overflow-visible"
                  onPointerMove={pick}
                  aria-hidden
                >
                  <line
                    x1={0}
                    x2={PW}
                    y1={ys(lo)}
                    y2={ys(lo)}
                    className="stroke-border"
                    vectorEffect="non-scaling-stroke"
                  />
                  {kind === "bar"
                    ? p.values.map((v, i) =>
                        v === null ? null : (
                          <rect
                            key={i}
                            x={xs(i) - PW / n / 2 + 0.5}
                            width={Math.max(0.5, PW / n - 1)}
                            y={Math.min(ys(v), ys(Math.max(lo, 0)))}
                            height={Math.abs(ys(Math.max(lo, 0)) - ys(v))}
                            fill={color}
                            fillOpacity={
                              index === null || index === i ? 1 : 0.55
                            }
                          />
                        )
                      )
                    : runs.map((r, i) => (
                        <g key={i}>
                          {kind === "area" && (
                            <path
                              d={`M${r[0][0]} ${ys(lo)}L${r.map((q) => q.join(" ")).join("L")}L${r.at(-1)![0]} ${ys(lo)}Z`}
                              fill={color}
                              fillOpacity={0.16}
                            />
                          )}
                          <path
                            d={`M${r.map((q) => q.join(" ")).join("L")}`}
                            fill="none"
                            stroke={color}
                            strokeWidth={2}
                            vectorEffect="non-scaling-stroke"
                          />
                        </g>
                      ))}
                  {index !== null && (
                    <line
                      x1={xs(index)}
                      x2={xs(index)}
                      y1={0}
                      y2={PH}
                      className="stroke-foreground/40"
                      vectorEffect="non-scaling-stroke"
                    />
                  )}
                </svg>
                <div
                  aria-hidden
                  className="flex justify-between text-[10px] text-muted-foreground"
                >
                  <span>{index !== null ? x[index] : x[0]}</span>
                  {index === null && <span>{x.at(-1)}</span>}
                </div>
              </figure>
            )
          })}
        </div>
      </div>
    </ChartCard>
  )
}
