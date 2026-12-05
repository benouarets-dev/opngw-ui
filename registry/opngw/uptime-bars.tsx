"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
} from "lucide-react"
import * as React from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

/** The state of one day. `none`: not monitored yet. */
export type UptimeStatus = "up" | "degraded" | "down" | "none"

/** One day of the history. */
export interface UptimeDay {
  /** `YYYY-MM-DD`. */
  date: string
  status: UptimeStatus
  /** Share of the day the service was up, 0–1. */
  uptime?: number
  /** e.g. the incident of the day. */
  note?: string
}

/** The texts of the uptime bars. */
export interface UptimeBarsLabels {
  status: Record<UptimeStatus, string>
  /** Under the left end: `{n}` days. */
  ago: string
  today: string
  /** Next to the overall figure. */
  uptime: string
  /** Accessible name of the bar row: `{label}`. */
  list: string
  /** Accessible name of the legend. */
  legend: string
}

export const UPTIME_BARS_LABELS: UptimeBarsLabels = {
  status: {
    up: "Operational",
    degraded: "Degraded",
    down: "Outage",
    none: "No data",
  },
  ago: "{n} days ago",
  today: "Today",
  uptime: "uptime",
  list: "{label}, daily status",
  legend: "Legend",
}

const BAR: Record<UptimeStatus, string> = {
  up: "bg-success",
  degraded: "bg-warning",
  down: "bg-destructive",
  none: "bg-muted",
}

const ICON: Record<UptimeStatus, React.ElementType> = {
  up: CircleCheckIcon,
  degraded: CircleAlertIcon,
  down: CircleXIcon,
  none: CircleDashedIcon,
}

const INK: Record<UptimeStatus, string> = {
  up: "text-success",
  degraded: "text-warning",
  down: "text-destructive",
  none: "text-muted-foreground",
}

/**
 * A status-page row: the service's name and overall uptime, then one bar per day (90 by default)
 * in green, amber or red, with a tooltip of the date, state, uptime and incident note per day.
 * The bar row is a list whose items carry the same text, so the history does not rest on colour.
 * It is one tab stop: the arrow keys (and Home, End) move between the days, and the focused day
 * shows its tooltip. `legend` adds the states shown with an icon and a name. Dates are read as UTC.
 */
export function UptimeBars({
  label,
  days,
  uptime: fixedUptime,
  locale = "en-US",
  legend = false,
  labels: custom,
  className,
}: {
  /** The service, e.g. "API". */
  label: React.ReactNode
  /** Oldest first. */
  days: UptimeDay[]
  /** The overall figure; defaults to the mean of the days with an `uptime`. */
  uptime?: number
  /** BCP 47 locale of the dates and percentages. */
  locale?: string
  /** A legend of the states in the history, each with an icon and its name. */
  legend?: boolean
  labels?: Partial<UptimeBarsLabels>
  className?: string
}) {
  const labels = { ...UPTIME_BARS_LABELS, ...custom }
  const percent = new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: 2,
  })
  const measured = days.filter((d) => d.uptime !== undefined)
  const overall =
    fixedUptime ??
    (measured.length
      ? measured.reduce((s, d) => s + (d.uptime ?? 0), 0) / measured.length
      : undefined)
  const date = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const name = typeof label === "string" ? label : ""
  // Roving tab stop: one day is tabbable (today until another is focused).
  const [active, setActive] = React.useState<number | null>(null)
  const current = Math.min(active ?? days.length - 1, days.length - 1)
  const items = React.useRef<(HTMLLIElement | null)[]>([])
  const move = (event: React.KeyboardEvent, index: number) => {
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? index + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? days.length - 1
              : undefined
    if (next === undefined) return
    event.preventDefault()
    const clamped = Math.max(0, Math.min(days.length - 1, next))
    setActive(clamped)
    items.current[clamped]?.focus()
  }
  const shown = legend
    ? (["up", "degraded", "down", "none"] as const).filter((s) =>
        days.some((d) => d.status === s)
      )
    : []
  return (
    <div
      data-slot="uptime-bars"
      className={cn("flex flex-col gap-2", className)}
    >
      <div className="flex items-baseline gap-2 text-sm">
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {overall !== undefined && (
          <span className="text-muted-foreground tabular-nums">
            {percent.format(overall)} {labels.uptime}
          </span>
        )}
      </div>
      <ul
        aria-label={labels.list.replace("{label}", name)}
        className="flex h-8 gap-px sm:gap-0.5"
      >
        {days.map((d, i) => {
          const text = [
            date.format(Date.parse(`${d.date}T00:00:00Z`)),
            labels.status[d.status],
            d.uptime !== undefined ? percent.format(d.uptime) : undefined,
            d.note,
          ]
            .filter(Boolean)
            .join(" · ")
          return (
            <Tooltip key={d.date}>
              <TooltipTrigger
                render={
                  <li
                    ref={(node) => {
                      items.current[i] = node
                      return () => {
                        items.current[i] = null
                      }
                    }}
                    tabIndex={i === current ? 0 : -1}
                    aria-label={text}
                    onKeyDown={(event) => move(event, i)}
                    onFocus={() => setActive(i)}
                    className={cn(
                      "h-full min-w-0.5 flex-1 rounded-[2px] outline-none hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      BAR[d.status]
                    )}
                  />
                }
              />
              <TooltipContent>{text}</TooltipContent>
            </Tooltip>
          )
        })}
      </ul>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{labels.ago.replace("{n}", String(days.length))}</span>
        <span>{labels.today}</span>
      </div>
      {shown.length > 0 && (
        <ul
          aria-label={labels.legend}
          className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {shown.map((s) => {
            const Icon = ICON[s]
            return (
              <li key={s} className="inline-flex items-center gap-1.5">
                <Icon aria-hidden className={cn("size-3.5", INK[s])} />
                {labels.status[s]}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
