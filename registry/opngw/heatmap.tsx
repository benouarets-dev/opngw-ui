"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/** One day of a calendar heatmap. */
export interface HeatmapDay {
  /** `YYYY-MM-DD`. */
  date: string
  /** `null` when nothing was measured. */
  value: number | null
}

/** The texts of the heatmaps. */
export interface HeatmapLabels {
  less: string
  more: string
  /** Tooltip of a cell: `{value}`, `{when}`. */
  cell: string
  noData: string
  /** Accessible summary: `{label}`, `{total}`, `{max}`, `{when}` (the busiest cell). */
  summary: string
  /** Under a calendar that is wider than its box (it starts scrolled to the latest weeks). */
  scrollHint: string
}

export const HEATMAP_LABELS: HeatmapLabels = {
  less: "Less",
  more: "More",
  cell: "{value} · {when}",
  noData: "No data",
  summary: "{label}: {total} in total, busiest {when} with {max}",
  scrollHint: "Scroll sideways for earlier weeks",
}

/** Lightness steps of the scale: an empty cell, then four shares of `color`. */
const STEPS = [0, 25, 50, 75, 100]

/** Background of a level (0 = none) in one hue, from the muted surface to `color`. */
const levelColor = (level: number, color: string) =>
  level === 0
    ? "var(--muted)"
    : `color-mix(in oklch, ${color} ${STEPS[level]}%, var(--muted))`

/**
 * Level 0–4 of a value against the largest value (0 only for zero or no data), or against
 * fixed `thresholds` (the upper ends of levels 1–3; above the last is level 4).
 */
const levelOf = (value: number | null, max: number, thresholds?: number[]) =>
  !value || max <= 0
    ? 0
    : thresholds?.length
      ? Math.min(4, 1 + thresholds.filter((t) => value > t).length)
      : Math.min(4, Math.max(1, Math.ceil((value / max) * 4)))

/** Cell sizes of the calendar heatmap in rem. */
const CELL = { sm: 0.625, md: 0.75, lg: 1 } as const

/** "Less ▢▢▢▢▢ More" under a heatmap. */
function HeatLegend({
  color,
  labels,
}: {
  color: string
  labels: HeatmapLabels
}) {
  return (
    <div
      aria-hidden
      className="flex items-center justify-end gap-1 text-xs text-muted-foreground"
    >
      <span className="mr-1">{labels.less}</span>
      {STEPS.map((_, level) => (
        <span
          key={level}
          className="size-2.5 rounded-[2px]"
          style={{ background: levelColor(level, color) }}
        />
      ))}
      <span className="ml-1">{labels.more}</span>
    </div>
  )
}

type Hover = { text: string; x: number; y: number } | null

/**
 * A floating readout for the cell under the pointer. Event delegation on the grid: each cell
 * carries its text in `data-tip`, so hundreds of cells need no tooltip component each.
 */
function useCellTip() {
  const [hover, setHover] = React.useState<Hover>(null)
  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-tip]"
    )
    if (!cell) return setHover(null)
    const box = event.currentTarget.getBoundingClientRect()
    const rect = cell.getBoundingClientRect()
    setHover({
      text: cell.dataset.tip ?? "",
      x: rect.left - box.left + event.currentTarget.scrollLeft + rect.width / 2,
      y: rect.top - box.top + event.currentTarget.scrollTop,
    })
  }
  const tip = hover && (
    <span
      role="presentation"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background tabular-nums"
      style={{ left: hover.x, top: hover.y - 6 }}
    >
      {hover.text}
    </span>
  )
  return {
    tip,
    handlers: {
      onPointerMove,
      // A tap on a touch screen shows the cell too (there is no hover).
      onPointerDown: onPointerMove,
      onPointerLeave: () => setHover(null),
    },
  }
}

/**
 * Starts a wide calendar scrolled to its latest weeks and tracks whether it scrolls at all (for
 * the hint): a ref callback with a ResizeObserver, no effect.
 */
function useLatestScroll() {
  const [overflow, setOverflow] = React.useState(false)
  const ref = React.useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    el.scrollLeft = el.scrollWidth
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, overflow] as const
}

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "")

const DAY = 86_400_000

/**
 * A GitHub-style calendar heatmap: one square per day, weeks as columns, months along the top
 * and weekdays down the side, shaded in one hue by the day's value against the busiest day.
 * Hovering a day shows its value and date; screen readers get a total and the busiest day.
 * Dates are read as UTC, so server and browser agree.
 */
export function CalendarHeatmap({
  days,
  label = "Activity",
  color = "var(--chart-1)",
  weekStart = 1,
  locale = "en-US",
  formatValue = (v) => v.toLocaleString(locale ?? "en-US"),
  showWeekdays = true,
  showLegend = true,
  cellSize = "md",
  thresholds,
  selected,
  onSelect,
  labels: custom,
  className,
}: {
  /** Consecutive days, oldest first (a year, a quarter). */
  days: HeatmapDay[]
  /** What is counted, for the accessible summary. */
  label?: string
  /** The hue of the scale. */
  color?: string
  /** First row: 0 = Sunday, 1 = Monday. */
  weekStart?: 0 | 1
  /** BCP 47 locale of the month and weekday names. */
  locale?: string
  formatValue?: (value: number) => string
  showWeekdays?: boolean
  /** The "Less … More" scale under the grid. */
  showLegend?: boolean
  /** Square size: sm (a compact year in a widget), md, lg (a quarter). */
  cellSize?: keyof typeof CELL
  /** Fixed upper ends of levels 1–3 (e.g. `[2, 5, 10]`) instead of shares of the busiest day. */
  thresholds?: number[]
  /** The selected day (`YYYY-MM-DD`); it gets a ring. */
  selected?: string | null
  /** Makes days buttons: called with the day (filter the page by it). */
  onSelect?: (date: string) => void
  labels?: Partial<HeatmapLabels>
  className?: string
}) {
  const labels = { ...HEATMAP_LABELS, ...custom }
  const { tip, handlers } = useCellTip()
  const [scrollTo, overflow] = useLatestScroll()
  const cell = `${CELL[cellSize]}rem`
  const month = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "short",
    timeZone: "UTC",
  })
  const weekday = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "short",
    timeZone: "UTC",
  })
  const full = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const max = Math.max(0, ...days.map((d) => d.value ?? 0))
  const first = days.length ? Date.parse(`${days[0].date}T00:00:00Z`) : 0
  const offset = (new Date(first).getUTCDay() - weekStart + 7) % 7
  const columns = Math.ceil((days.length + offset) / 7)
  const busiest = days.reduce<HeatmapDay | undefined>(
    (best, d) => ((d.value ?? 0) > (best?.value ?? 0) ? d : best),
    undefined
  )
  const total = days.reduce((s, d) => s + (d.value ?? 0), 0)
  const summary = fill(labels.summary, {
    label,
    total: formatValue(total),
    max: formatValue(max),
    when: busiest ? full.format(Date.parse(`${busiest.date}T00:00:00Z`)) : "",
  })
  // A month label over the first column that starts in a new month.
  const months: { column: number; text: string }[] = []
  const top = (c: number) => Math.max(first, first + (c * 7 - offset) * DAY)
  for (let c = 0; c < columns; c++) {
    const m = new Date(top(c)).getUTCMonth()
    if (c > 0 && m === new Date(top(c - 1)).getUTCMonth()) continue
    months.push({ column: c, text: month.format(top(c)) })
  }
  // The first, partial month gives way when the next label would collide with it.
  if (months.length > 1 && months[1].column - months[0].column < 3)
    months.shift()
  return (
    <div
      data-slot="calendar-heatmap"
      className={cn("flex flex-col gap-2", className)}
    >
      <div
        ref={scrollTo}
        className="relative overflow-x-auto overscroll-x-contain"
        {...handlers}
      >
        <div
          className="grid w-max gap-[3px] text-[10px] text-muted-foreground"
          style={{
            gridTemplateColumns: `${showWeekdays ? "auto " : ""}repeat(${columns}, ${cell})`,
          }}
        >
          {showWeekdays && (
            <span className="sticky left-0 z-[1] bg-background" />
          )}
          {Array.from({ length: columns }, (_, c) => (
            <span key={c} className="h-3 overflow-visible whitespace-nowrap">
              {months.find((m) => m.column === c)?.text}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, row) => (
            <React.Fragment key={row}>
              {showWeekdays && (
                <span
                  className="sticky left-0 z-[1] bg-background pr-1"
                  style={{ lineHeight: cell }}
                >
                  {row % 2 === 0
                    ? weekday.format(Date.UTC(2024, 0, 7 + weekStart + row))
                    : ""}
                </span>
              )}
              {Array.from({ length: columns }, (_, c) => {
                const i = c * 7 + row - offset
                const day = days[i]
                if (!day) return <span key={c} />
                const when = full.format(Date.parse(`${day.date}T00:00:00Z`))
                const tipText = fill(labels.cell, {
                  value:
                    day.value === null ? labels.noData : formatValue(day.value),
                  when,
                })
                const style = {
                  width: cell,
                  height: cell,
                  background: levelColor(
                    levelOf(day.value, max, thresholds),
                    color
                  ),
                }
                return onSelect ? (
                  <button
                    key={c}
                    type="button"
                    data-tip={tipText}
                    aria-label={tipText}
                    aria-pressed={selected === day.date}
                    onClick={() => onSelect(day.date)}
                    className={cn(
                      "rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected === day.date &&
                        "ring-2 ring-foreground ring-offset-1 ring-offset-background"
                    )}
                    style={style}
                  />
                ) : (
                  <span
                    key={c}
                    data-tip={tipText}
                    className="rounded-[2px]"
                    style={style}
                  />
                )
              })}
            </React.Fragment>
          ))}
        </div>
        <span role="img" aria-label={summary} className="sr-only" />
        {tip}
      </div>
      {overflow && (
        <p className="text-xs text-muted-foreground">{labels.scrollHint}</p>
      )}
      {showLegend && <HeatLegend color={color} labels={labels} />}
    </div>
  )
}

/**
 * An hour-of-week heatmap: seven rows of 24 hours, shaded in one hue by each hour's value
 * against the busiest hour (traffic by weekday and hour, build queue load). Hovering a cell shows
 * the value, weekday and hour; screen readers get a total and the busiest slot.
 */
export function HourHeatmap({
  values,
  label = "Activity",
  color = "var(--chart-1)",
  dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  formatHour = (hour) => `${String(hour).padStart(2, "0")}:00`,
  formatValue: formatValueProp,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** Seven rows of 24 values, in the order of `dayLabels`; `null` for no data. */
  values: (number | null)[][]
  label?: string
  color?: string
  dayLabels?: string[]
  formatHour?: (hour: number) => string
  formatValue?: (value: number) => string
  /** Formats values when no `formatValue` is given. */
  locale?: string
  labels?: Partial<HeatmapLabels>
  className?: string
}) {
  const labels = { ...HEATMAP_LABELS, ...custom }
  const formatValue =
    formatValueProp ?? ((v: number) => v.toLocaleString(locale ?? "en-US"))
  const { tip, handlers } = useCellTip()
  const flat = values.flat()
  const max = Math.max(0, ...flat.map((v) => v ?? 0))
  const total = flat.reduce<number>((s, v) => s + (v ?? 0), 0)
  let best = { day: 0, hour: 0, value: -1 }
  values.forEach((row, day) =>
    row.forEach((v, hour) => {
      if ((v ?? 0) > best.value) best = { day, hour, value: v ?? 0 }
    })
  )
  const summary = fill(labels.summary, {
    label,
    total: formatValue(total),
    max: formatValue(max),
    when: `${dayLabels[best.day] ?? ""} ${formatHour(best.hour)}`,
  })
  return (
    <div
      data-slot="hour-heatmap"
      className={cn("flex flex-col gap-2", className)}
    >
      <div className="relative" {...handlers}>
        <div
          className="grid gap-[3px] text-[10px] text-muted-foreground"
          style={{ gridTemplateColumns: "auto repeat(24, minmax(0, 1fr))" }}
        >
          {values.map((row, day) => (
            <React.Fragment key={day}>
              <span className="self-center pr-1 leading-none">
                {dayLabels[day]}
              </span>
              {row.map((v, hour) => (
                <span
                  key={hour}
                  data-tip={fill(labels.cell, {
                    value: v === null ? labels.noData : formatValue(v),
                    when: `${dayLabels[day] ?? ""} ${formatHour(hour)}`,
                  })}
                  className="h-5 rounded-[2px]"
                  style={{ background: levelColor(levelOf(v, max), color) }}
                />
              ))}
            </React.Fragment>
          ))}
          <span />
          {Array.from({ length: 24 }, (_, hour) => (
            <span key={hour} className="whitespace-nowrap">
              {hour % 6 === 0 ? formatHour(hour) : ""}
            </span>
          ))}
        </div>
        <span role="img" aria-label={summary} className="sr-only" />
        {tip}
      </div>
      <HeatLegend color={color} labels={labels} />
    </div>
  )
}
