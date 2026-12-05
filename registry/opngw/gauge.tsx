import {
  CircleAlertIcon,
  CircleCheckIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

/** A level from which the gauge changes its tone. */
export interface GaugeThreshold {
  value: number
  tone: "success" | "warning" | "danger"
  /** Spoken and shown with the value, e.g. "High". */
  label?: string
}

const STROKE = {
  default: "var(--chart-1)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--destructive)",
} as const

// The state's icon carries its colour; the label stays in text ink, so it reads in both themes.
const ICON = {
  success: { icon: CircleCheckIcon, className: "text-success" },
  warning: { icon: TriangleAlertIcon, className: "text-warning" },
  danger: { icon: CircleAlertIcon, className: "text-destructive" },
} as const

/** Point on a circle of radius `r` around (50, 50); 0° is up, clockwise. */
const polar = (deg: number, r: number) => {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: 50 + r * Math.cos(rad), y: 50 + r * Math.sin(rad) }
}

/** An SVG arc from `from` to `to` degrees, clockwise. */
const arc = (from: number, to: number, r: number) => {
  const a = polar(from, r)
  const b = polar(to, r)
  const large = to - from > 180 ? 1 : 0
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y}`
}

/**
 * A single value against its range as a radial gauge: a 240° arc (`variant="arc"`) or a full
 * progress ring (`variant="ring"`), the value and label in the centre. Thresholds colour the arc
 * (green, amber, red) and are marked as ticks; with `direction="below"` a threshold applies under
 * its value (free disk space). It is an ARIA meter, and the threshold's label is read with the
 * value, so colour is never the only cue. Renders on the server.
 */
export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  thresholds = [],
  direction = "above",
  variant = "arc",
  formatValue,
  locale = "en-US",
  unit,
  size = 140,
  thickness = 10,
  className,
}: {
  value: number
  min?: number
  max?: number
  /** Under the value, and the meter's accessible name. */
  label: string
  thresholds?: GaugeThreshold[]
  /** Whether a threshold applies at and above its value, or at and below it. */
  direction?: "above" | "below"
  variant?: "arc" | "ring"
  /** Formats the value; by default a whole number in `locale`. */
  formatValue?: (value: number) => string
  /** Formats the value when no `formatValue` is given. */
  locale?: string
  /** After the value, e.g. "%". */
  unit?: string
  /** Width of the gauge in pixels. */
  size?: number
  /** Width of the arc in viewBox units (of 100). */
  thickness?: number
  className?: string
}) {
  const clamped = Math.min(max, Math.max(min, value))
  const ratio = max > min ? (clamped - min) / (max - min) : 0
  const sorted = [...thresholds].sort((a, b) =>
    direction === "above" ? a.value - b.value : b.value - a.value
  )
  const active = sorted
    .filter((t) =>
      direction === "above" ? value >= t.value : value <= t.value
    )
    .at(-1)
  const tone = active?.tone ?? "default"
  const r = 50 - thickness / 2 - 1
  const start = variant === "arc" ? -120 : 0
  const sweep = variant === "arc" ? 240 : 360
  const track =
    variant === "arc" ? arc(start, start + sweep, r) : arc(0, 359.99, r)
  const format =
    formatValue ??
    ((v: number) =>
      new Intl.NumberFormat(locale ?? "en-US", {
        maximumFractionDigits: 0,
      }).format(v))
  const text = `${format(value)}${unit ?? ""}`
  const Icon = active ? ICON[active.tone].icon : null
  return (
    <div
      data-slot="gauge"
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={clamped}
      aria-valuetext={active?.label ? `${text}, ${active.label}` : text}
      className={cn("relative inline-flex flex-col items-center", className)}
      style={{ width: size }}
    >
      <svg
        viewBox={variant === "arc" ? "0 0 100 82" : "0 0 100 100"}
        className="w-full overflow-visible"
        aria-hidden
      >
        <path
          d={track}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={thickness}
          strokeLinecap="round"
        />
        {ratio > 0 && (
          <path
            d={track}
            fill="none"
            stroke={STROKE[tone]}
            strokeWidth={thickness}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={`${ratio * 100} 100`}
          />
        )}
        {thresholds.map((t) => {
          if (t.value <= min || t.value >= max) return null
          const deg = start + ((t.value - min) / (max - min)) * sweep
          const a = polar(deg, r - thickness / 2 - 2)
          const b = polar(deg, r - thickness / 2 - 5)
          return (
            <line
              key={t.value}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={STROKE[t.tone]}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          )
        })}
      </svg>
      <div
        className={cn(
          "absolute inset-x-0 flex flex-col items-center",
          variant === "arc" ? "top-[38%]" : "top-1/2 -translate-y-1/2"
        )}
      >
        <span className="text-2xl font-semibold tabular-nums">
          {format(value)}
          {unit && (
            <span className="text-sm font-normal text-muted-foreground">
              {unit}
            </span>
          )}
        </span>
        <span className="max-w-[80%] truncate text-xs text-muted-foreground">
          {label}
        </span>
        {active?.label && Icon && (
          <span className="inline-flex items-center gap-1 text-xs font-medium">
            <Icon
              aria-hidden
              className={cn("size-3.5 shrink-0", ICON[active.tone].className)}
            />
            {active.label}
          </span>
        )}
      </div>
    </div>
  )
}
