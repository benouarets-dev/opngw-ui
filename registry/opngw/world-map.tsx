"use client"

import * as React from "react"

import {
  countryName,
  fillLabel,
  flagEmoji,
} from "@/components/opngw/analytics-format"
import {
  WORLD_COUNTRY_PATHS,
  WORLD_MAP_VIEWBOX,
} from "@/components/opngw/world-map-paths"
import { cn } from "@/lib/utils"

/** The value of one country (ISO 3166-1 alpha-2). */
export interface WorldMapDatum {
  country: string
  value: number
}

/** The texts of the world map. */
export interface WorldMapLabels {
  /** What the values count, e.g. "visitors". */
  metric: string
  less: string
  more: string
  /** Accessible summary: `{metric}`, `{count}` countries, `{top}`, `{topValue}`. */
  summary: string
  /** Accessible name of a country: `{country}`, `{value}`, `{metric}`. */
  country: string
  noData: string
}

export const WORLD_MAP_LABELS: WorldMapLabels = {
  metric: "visitors",
  less: "Less",
  more: "More",
  summary:
    "Map of {metric} by country: {count} countries, most from {top} ({topValue})",
  country: "{country}: {value} {metric}",
  noData: "No data",
}

/** Share of the colour on the muted surface for a value (a square-root scale). */
const strength = (value: number, max: number) =>
  max <= 0 || value <= 0 ? 0 : 18 + 82 * Math.sqrt(value / max)

const fill = (pct: number) =>
  pct === 0
    ? "var(--muted)"
    : `color-mix(in oklch, var(--chart-1) ${pct.toFixed(0)}%, var(--muted))`

/**
 * A country choropleth without a map library: Natural Earth's 1:110m countries (public domain),
 * pre-projected (Equal Earth) to SVG paths in `world-map-paths.ts` (~50 KB). A sequential scale of
 * the theme's first chart colour, a tooltip on hover and focus, and `onSelect` on click or Enter
 * (filter on the country). Countries with data are keyboard-focusable.
 */
export function WorldMap({
  data,
  onSelect,
  selected = [],
  formatValue,
  locale = "en-US",
  labels: custom,
  className,
}: {
  data: WorldMapDatum[]
  onSelect?: (country: string) => void
  /** Countries filtered on, outlined. */
  selected?: string[]
  formatValue?: (value: number) => string
  /** Country names and numbers. */
  locale?: string
  labels?: Partial<WorldMapLabels>
  className?: string
}) {
  const labels = { ...WORLD_MAP_LABELS, ...custom }
  const number = new Intl.NumberFormat(locale ?? "en-US")
  const format = formatValue ?? ((v: number) => number.format(v))
  const values = new Map(data.map((d) => [d.country.toUpperCase(), d.value]))
  const max = Math.max(0, ...data.map((d) => d.value))
  const top = [...data].sort((a, b) => b.value - a.value)[0]
  const [hover, setHover] = React.useState<{
    id: string
    x: number
    y: number
    flip: boolean
  } | null>(null)
  const boxRef = React.useRef<HTMLDivElement>(null)

  const position = (clientX: number, clientY: number) => {
    const box = boxRef.current?.getBoundingClientRect()
    return box
      ? {
          x: clientX - box.left,
          y: clientY - box.top,
          flip: clientX - box.left > box.width / 2,
        }
      : { x: 0, y: 0, flip: false }
  }
  const nameOf = (id: string) => countryName(id, locale)
  const hovered = hover && {
    ...hover,
    name: nameOf(hover.id),
    value: values.get(hover.id),
  }
  const isSelected = (id: string) =>
    selected.some((s) => s.toUpperCase() === id)
  const summary = top
    ? fillLabel(labels.summary, {
        metric: labels.metric,
        count: data.filter((d) => d.value > 0).length,
        top: nameOf(top.country),
        topValue: format(top.value),
      })
    : labels.noData

  return (
    <figure
      data-slot="world-map"
      className={cn("relative m-0 flex flex-col gap-2", className)}
    >
      <div ref={boxRef} className="relative">
        <svg
          viewBox={WORLD_MAP_VIEWBOX}
          role="group"
          aria-label={summary}
          className="h-auto w-full"
          onPointerLeave={() => setHover(null)}
        >
          {WORLD_COUNTRY_PATHS.map((c) => {
            const value = values.get(c.id)
            const interactive = value !== undefined && value > 0
            const on = isSelected(c.id)
            return (
              <path
                key={c.id}
                d={c.d}
                fill={fill(strength(value ?? 0, max))}
                stroke={on ? "var(--foreground)" : "var(--background)"}
                strokeWidth={on ? 2.5 : 0.75}
                strokeLinejoin="round"
                tabIndex={interactive ? 0 : undefined}
                role={interactive ? "button" : undefined}
                aria-label={
                  interactive
                    ? fillLabel(labels.country, {
                        country: nameOf(c.id),
                        value: format(value ?? 0),
                        metric: labels.metric,
                      })
                    : undefined
                }
                aria-pressed={interactive && onSelect ? on : undefined}
                aria-hidden={interactive ? undefined : true}
                className={cn(
                  "transition-[fill] outline-none",
                  interactive &&
                    onSelect &&
                    "cursor-pointer hover:brightness-110 focus-visible:stroke-ring"
                )}
                onPointerMove={(e) =>
                  setHover({ id: c.id, ...position(e.clientX, e.clientY) })
                }
                onFocus={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  setHover({
                    id: c.id,
                    ...position(r.left + r.width / 2, r.top + r.height / 2),
                  })
                }}
                onBlur={() => setHover(null)}
                onClick={() => interactive && onSelect?.(c.id)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault()
                    onSelect?.(c.id)
                  }
                }}
              />
            )
          })}
        </svg>
        {hovered && (
          <div
            role="presentation"
            className="pointer-events-none absolute z-10 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md"
            style={{
              left: hovered.x,
              top: hovered.y,
              transform: `translate(${hovered.flip ? "calc(-100% - 12px)" : "12px"}, -50%)`,
            }}
          >
            <span className="mr-1">{flagEmoji(hovered.id)}</span>
            <span className="font-medium">{hovered.name}</span>
            <span className="ml-2 text-muted-foreground tabular-nums">
              {hovered.value !== undefined
                ? `${format(hovered.value)} ${labels.metric}`
                : labels.noData}
            </span>
          </div>
        )}
      </div>
      <figcaption
        aria-hidden
        className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
      >
        <span>{labels.less}</span>
        <span
          className="h-2 w-24 rounded-full"
          style={{
            background: `linear-gradient(to right, ${fill(18)}, ${fill(100)})`,
          }}
        />
        <span>{labels.more}</span>
      </figcaption>
    </figure>
  )
}
