"use client"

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
}

const BAR: Record<UptimeStatus, string> = {
  up: "bg-success",
  degraded: "bg-warning",
  down: "bg-destructive",
  none: "bg-muted",
}

/**
 * A status-page row: the service's name and overall uptime, then one bar per day (90 by default)
 * in green, amber or red, with a tooltip of the date, state, uptime and incident note per day.
 * The bar row is a list whose items carry the same text, so the history does not rest on colour.
 * Dates are read as UTC.
 */
export function UptimeBars({
  label,
  days,
  uptime: fixedUptime,
  locale = "en",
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
  labels?: Partial<UptimeBarsLabels>
  className?: string
}) {
  const labels = { ...UPTIME_BARS_LABELS, ...custom }
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2,
  })
  const measured = days.filter((d) => d.uptime !== undefined)
  const overall =
    fixedUptime ??
    (measured.length
      ? measured.reduce((s, d) => s + (d.uptime ?? 0), 0) / measured.length
      : undefined)
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const name = typeof label === "string" ? label : ""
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
        {days.map((d) => {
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
                    aria-label={text}
                    className={cn(
                      "h-full min-w-0.5 flex-1 rounded-[2px] hover:opacity-80",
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
    </div>
  )
}
