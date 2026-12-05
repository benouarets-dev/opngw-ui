"use client"

import { CheckIcon } from "lucide-react"
import * as React from "react"

import { ChartCard, type ChartCardLabels } from "@/components/opngw/chart-card"
import {
  fill,
  numberFormat,
  percentFormat,
  seriesColor,
} from "@/components/opngw/chart-kit"
import { cn } from "@/lib/utils"

/** A goal: progress `value` toward `target`. */
export interface RingGoal {
  key: string
  label: string
  value: number
  target: number
  /** Unit after the numbers, e.g. "%" or "M USD". */
  unit?: string
  /** A CSS colour; by default the palette slot of its position. */
  color?: string
}

/** The texts of the progress rings. */
export interface ProgressRingsLabels extends Partial<ChartCardLabels> {
  goal: string
  value: string
  target: string
  progress: string
  reached: string
  /** Under a ring: `{value}`, `{target}`. */
  ofTarget: string
  /** Per goal: `{label}`, `{value}`, `{target}`, `{progress}`. */
  item: string
  /** Accessible summary: `{title}`, `{items}`. */
  summary: string
}

export const PROGRESS_RINGS_LABELS: ProgressRingsLabels = {
  goal: "Goal",
  value: "Current",
  target: "Target",
  progress: "Progress",
  reached: "Reached",
  ofTarget: "{value} of {target}",
  item: "{label} {progress} ({value} of {target})",
  summary: "{title}: {items}",
}

/** One ring as SVG: a muted track, the progress arc with round ends, an overrun lap above. */
function Ring({
  progress,
  radius,
  stroke,
  color,
}: {
  progress: number
  radius: number
  stroke: number
  color: string
}) {
  const c = 2 * Math.PI * radius
  const p = Math.max(0, progress)
  const lap = Math.min(1, p)
  return (
    <g>
      <circle
        r={radius}
        fill="none"
        stroke="var(--muted)"
        strokeWidth={stroke}
      />
      <circle
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${lap * c} ${c}`}
        transform="rotate(-90)"
      />
      {p > 1 && (
        <circle
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${Math.min(1, p - 1) * c} ${c}`}
          transform="rotate(-90)"
          style={{ filter: "brightness(0.8)" }}
        />
      )}
    </g>
  )
}

/**
 * Progress or goal rings: how far each goal is toward its target. `variant="grid"` draws a
 * ring per goal with the percentage inside and value of target below; `"nested"` draws
 * concentric rings (activity rings, ≤ 5 goals) with a legend; `"single"` one large ring for a
 * headline goal. Overruns draw a second, darker lap and a "Reached" check (icon + text).
 */
export function ProgressRings({
  title,
  description,
  action,
  footer,
  goals,
  variant = "grid",
  size = 96,
  locale = "en-US",
  formatValue,
  bare,
  labels: custom,
  className,
}: {
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  footer?: React.ReactNode
  goals: RingGoal[]
  variant?: "grid" | "nested" | "single"
  /** Ring diameter in pixels (grid); nested and single are twice as large. */
  size?: number
  locale?: string
  formatValue?: (value: number, goal: RingGoal) => string
  bare?: boolean
  labels?: Partial<ProgressRingsLabels>
  className?: string
}) {
  const labels = { ...PROGRESS_RINGS_LABELS, ...custom }
  const number = numberFormat(locale, { maximumFractionDigits: 2 })
  const percent = percentFormat(locale)
  const format =
    formatValue ??
    ((v: number, g: RingGoal) =>
      `${number.format(v)}${g.unit ? ` ${g.unit}` : ""}`)
  const items = goals.map((g, i) => ({
    ...g,
    color: g.color ?? seriesColor(i),
    progress: g.target ? g.value / g.target : 0,
  }))
  const text = (g: (typeof items)[number]) =>
    fill(labels.item, {
      label: g.label,
      value: format(g.value, g),
      target: format(g.target, g),
      progress: percent(g.progress),
    })
  const summary = fill(labels.summary, {
    title,
    items: items.map(text).join("; "),
  })
  const table = {
    columns: [
      { key: "label", label: labels.goal },
      { key: "value", label: labels.value, numeric: true },
      { key: "target", label: labels.target, numeric: true },
      { key: "progress", label: labels.progress, numeric: true },
    ],
    rows: items.map((g) => ({
      label: g.label,
      value: format(g.value, g),
      target: format(g.target, g),
      progress: percent(g.progress),
    })),
  }
  const card = (children: React.ReactNode) => (
    <ChartCard
      title={title}
      description={description}
      action={action}
      footer={footer}
      summary={summary}
      bare={bare}
      labels={labels}
      className={className}
      empty={goals.length === 0}
      table={table}
    >
      {children}
    </ChartCard>
  )
  if (variant === "nested" || variant === "single") {
    const shown = variant === "single" ? items.slice(0, 1) : items.slice(0, 5)
    const d = size * 2
    const stroke =
      variant === "single" ? d * 0.09 : Math.min(14, d / (shown.length * 3.2))
    const head = shown[0]
    return card(
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <div className="relative shrink-0" style={{ width: d, height: d }}>
          <svg
            viewBox={`${-d / 2} ${-d / 2} ${d} ${d}`}
            width={d}
            height={d}
            aria-hidden
          >
            {shown.map((g, i) => (
              <Ring
                key={g.key}
                progress={g.progress}
                radius={d / 2 - stroke / 2 - i * (stroke + 3)}
                stroke={stroke}
                color={g.color}
              />
            ))}
          </svg>
          {variant === "single" && head && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-semibold tabular-nums">
                {percent(head.progress)}
              </span>
              <span className="max-w-[65%] text-xs text-balance text-muted-foreground">
                {fill(labels.ofTarget, {
                  value: format(head.value, head),
                  target: format(head.target, head),
                })}
              </span>
            </div>
          )}
        </div>
        {variant === "nested" && (
          <ul className="flex flex-col gap-2 text-sm">
            {shown.map((g) => (
              <li key={g.key} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: g.color }}
                />
                <span className="min-w-24 pr-2 whitespace-nowrap">
                  {g.label}
                </span>
                <span className="font-mono tabular-nums">
                  {percent(g.progress)}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {fill(labels.ofTarget, {
                    value: format(g.value, g),
                    target: format(g.target, g),
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
  const stroke = Math.max(6, size * 0.1)
  return card(
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
      {items.map((g) => (
        <li
          key={g.key}
          className="flex flex-col items-center gap-2 text-center"
        >
          <div className="relative" style={{ width: size, height: size }}>
            <svg
              viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
              width={size}
              height={size}
              aria-hidden
            >
              <Ring
                progress={g.progress}
                radius={size / 2 - stroke / 2}
                stroke={stroke}
                color={g.color}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums">
              {percent(g.progress)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{g.label}</span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {fill(labels.ofTarget, {
                value: format(g.value, g),
                target: format(g.target, g),
              })}
            </span>
            {g.progress >= 1 && (
              <span
                className={cn(
                  "inline-flex items-center justify-center gap-1 text-xs text-success"
                )}
              >
                <CheckIcon aria-hidden className="size-3" />
                {labels.reached}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
