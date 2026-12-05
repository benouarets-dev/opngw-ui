"use client"

import {
  MonitorIcon,
  MousePointerClickIcon,
  SmartphoneIcon,
  TabletIcon,
} from "lucide-react"
import * as React from "react"

import { fillLabel, flagEmoji } from "@/components/opngw/analytics-format"
import {
  LiveIndicator,
  type LiveState,
} from "@/components/opngw/live-indicator"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** One anonymous pageview or event as it arrives: no IP, no user id, no fingerprint. */
export interface RealtimeVisit {
  /** Unique per hit. */
  id: string
  /** Epoch milliseconds. */
  at: number
  page: string
  /** The referrer domain; empty or undefined for direct. */
  referrer?: string
  /** ISO 3166-1 alpha-2. */
  country?: string
  device?: "desktop" | "mobile" | "tablet"
  browser?: string
  /** Set for a custom event; a pageview otherwise. */
  event?: string
  /** An anonymous, daily-rotating session hash, to count visitors. */
  session?: string
}

/** The texts of the realtime feed. */
export interface RealtimeFeedLabels {
  activeVisitors: string
  perMinute: string
  /** Accessible summary of the minute chart: `{total}`, `{minutes}`, `{max}`. */
  chartSummary: string
  activePages: string
  feed: string
  direct: string
  empty: string
  pageview: string
  /** Accessible text of a feed row: `{what}`, `{page}`, `{from}`, `{country}`, `{device}`, `{when}`. */
  row: string
  desktop: string
  mobile: string
  tablet: string
  minutesAgo: string
  now: string
  visitors: string
}

export const REALTIME_FEED_LABELS: RealtimeFeedLabels = {
  activeVisitors: "Current visitors",
  perMinute: "Pageviews per minute",
  chartSummary:
    "{total} pageviews in the last {minutes} minutes, at most {max} in a minute",
  activePages: "Active pages",
  feed: "Latest activity",
  direct: "Direct",
  empty: "Waiting for visitors…",
  pageview: "Pageview",
  row: "{what} of {page} from {from}, {country}, {device}, {when}",
  desktop: "Desktop",
  mobile: "Mobile",
  tablet: "Tablet",
  minutesAgo: "−{minutes} min",
  now: "now",
  visitors: "visitors",
}

const DEVICE_ICON = {
  desktop: MonitorIcon,
  mobile: SmartphoneIcon,
  tablet: TabletIcon,
} as const

const MINUTE = 60_000

/** A tiny external store of the hits; `useSyncExternalStore` reads it. */
function createVisitStore(initial: RealtimeVisit[], max: number) {
  let items = [...initial].sort((a, b) => b.at - a.at).slice(0, max)
  return {
    get: () => items,
    push: (visit: RealtimeVisit) => {
      if (items.some((v) => v.id === visit.id)) return
      items = [visit, ...items].sort((a, b) => b.at - a.at).slice(0, max)
    },
  }
}

/** A clock that ticks every `interval` ms through `useSyncExternalStore`. */
function createClock(start: number, read: () => number, interval: number) {
  let value = start
  return {
    get: () => value,
    subscribe: (listener: () => void) => {
      value = read()
      const timer = setInterval(() => {
        value = read()
        listener()
      }, interval)
      return () => clearInterval(timer)
    },
  }
}

/**
 * The realtime view of a web-analytics dashboard: current visitors, pageviews per minute over the
 * last 30 minutes, the active pages and a live list of anonymous hits (page, referrer, country,
 * device). Driven by props: `visits` is the initial state, `subscribe` delivers new hits (wire it
 * to your WebSocket or SSE stream; it returns its unsubscribe). No personal data is shown or
 * needed.
 */
export function RealtimeFeed({
  visits,
  subscribe,
  now,
  clock = Date.now,
  tick = 5_000,
  minutes = 30,
  activeWindow = 5,
  max = 200,
  active,
  liveState = "connected",
  favicon,
  onSelectPage,
  locale = "en-US",
  labels: custom,
  className,
}: {
  /** The hits so far (any order). Read once; remount with a `key` to reset. */
  visits: RealtimeVisit[]
  /** Calls `push` for every new hit; returns the unsubscribe. */
  subscribe?: (push: (visit: RealtimeVisit) => void) => () => void
  /** The current time on the server and the first render; the latest hit by default. */
  now?: number
  /** The current time on the client after mounting. */
  clock?: () => number
  /** How often the relative times and windows move on, in ms. */
  tick?: number
  /** Length of the minute chart. */
  minutes?: number
  /** Minutes a visitor and a page count as active. */
  activeWindow?: number
  /** Hits kept in memory. */
  max?: number
  /** The current visitors from the server; counted from the sessions otherwise. */
  active?: number
  liveState?: LiveState
  favicon?: (domain: string) => string | undefined
  /** An active page was clicked. */
  onSelectPage?: (page: string) => void
  locale?: string
  labels?: Partial<RealtimeFeedLabels>
  className?: string
}) {
  const labels = { ...REALTIME_FEED_LABELS, ...custom }
  const [store] = React.useState(() => createVisitStore(visits, max))
  const start = now ?? visits.reduce((m, v) => Math.max(m, v.at), 0)
  const [timer] = React.useState(() => createClock(start, clock, tick))
  const subscribeVisits = React.useCallback(
    (listener: () => void) =>
      subscribe
        ? subscribe((visit) => {
            store.push(visit)
            listener()
          })
        : () => {},
    [store, subscribe]
  )
  const items = React.useSyncExternalStore(
    subscribeVisits,
    store.get,
    store.get
  )
  const time = React.useSyncExternalStore(
    timer.subscribe,
    timer.get,
    () => start
  )
  const current = Math.max(time, items[0]?.at ?? 0)

  const number = new Intl.NumberFormat(locale ?? "en-US")
  const relative = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
    style: "narrow",
  })
  const ago = (at: number) => {
    const s = Math.round((current - at) / 1000)
    return s < 60
      ? relative.format(-Math.max(0, s), "second")
      : relative.format(-Math.round(s / 60), "minute")
  }

  // Pageviews per minute, oldest first.
  const buckets = Array.from({ length: minutes }, () => 0)
  const end = Math.floor(current / MINUTE)
  for (const v of items) {
    if (v.event) continue
    const i = minutes - 1 - (end - Math.floor(v.at / MINUTE))
    if (i >= 0 && i < minutes) buckets[i]++
  }
  const top = Math.max(1, ...buckets)
  const total = buckets.reduce((a, b) => a + b, 0)

  const recent = items.filter((v) => current - v.at <= activeWindow * MINUTE)
  const sessions = new Set(recent.map((v) => v.session ?? v.id))
  const visitors = active ?? sessions.size
  const pageCounts = new Map<string, Set<string>>()
  for (const v of recent) {
    if (v.event) continue
    const set = pageCounts.get(v.page) ?? new Set<string>()
    set.add(v.session ?? v.id)
    pageCounts.set(v.page, set)
  }
  const pages = [...pageCounts.entries()]
    .map(([page, set]) => ({ page, count: set.size }))
    .sort((a, b) => b.count - a.count || a.page.localeCompare(b.page))
    .slice(0, 8)
  const pagesTop = Math.max(1, ...pages.map((p) => p.count))

  return (
    <div
      data-slot="realtime-feed"
      className={cn("grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]", className)}
    >
      <div className="grid min-w-0 gap-4">
        <Card className="gap-4 px-4 py-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-sm text-muted-foreground">
                {labels.activeVisitors}
              </span>
              <span
                className="text-3xl font-semibold tabular-nums"
                aria-live="polite"
              >
                {number.format(visitors)}
              </span>
            </div>
            <LiveIndicator state={liveState} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-xs text-muted-foreground">
              {labels.perMinute}
            </span>
            <div
              role="img"
              aria-label={fillLabel(labels.chartSummary, {
                total: number.format(total),
                minutes,
                max: number.format(Math.max(0, ...buckets)),
              })}
              className="flex h-24 items-end gap-[3px]"
            >
              {buckets.map((count, i) => (
                <span
                  key={i}
                  title={`${fillLabel(labels.minutesAgo, { minutes: minutes - 1 - i })}: ${number.format(count)}`}
                  className="min-w-0 flex-1 rounded-t-[2px] transition-[height] duration-500"
                  style={{
                    height: `${Math.max(2, (count / top) * 100)}%`,
                    background:
                      count === 0
                        ? "var(--muted)"
                        : i === minutes - 1
                          ? "color-mix(in oklch, var(--chart-1) 55%, transparent)"
                          : "var(--chart-1)",
                  }}
                />
              ))}
            </div>
            <div
              aria-hidden
              className="flex justify-between text-[10px] text-muted-foreground tabular-nums"
            >
              <span>
                {fillLabel(labels.minutesAgo, { minutes: minutes - 1 })}
              </span>
              <span>{labels.now}</span>
            </div>
          </div>
        </Card>
        <Card className="gap-2 px-4 py-4">
          <h3 className="text-sm font-medium">{labels.activePages}</h3>
          {pages.length === 0 ? (
            <p className="py-4 text-sm text-muted-foreground">{labels.empty}</p>
          ) : (
            <table className="w-full table-fixed border-separate border-spacing-y-0.5">
              <caption className="sr-only">{labels.activePages}</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">{labels.activePages}</th>
                  <th scope="col">{labels.visitors}</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.page} className="relative">
                    <td className="max-w-0">
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 rounded-md"
                        style={{
                          width: `${(p.count / pagesTop) * 100}%`,
                          background:
                            "color-mix(in oklch, var(--chart-1) 16%, transparent)",
                        }}
                      />
                      {onSelectPage ? (
                        <button
                          type="button"
                          onClick={() => onSelectPage(p.page)}
                          className="relative block h-7 w-full truncate rounded-md px-2 text-left font-mono text-xs outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        >
                          {p.page}
                        </button>
                      ) : (
                        <span className="relative block h-7 truncate px-2 font-mono text-xs leading-7">
                          {p.page}
                        </span>
                      )}
                    </td>
                    <td className="w-12 text-right text-sm font-medium tabular-nums">
                      {number.format(p.count)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
      <Card className="min-h-0 gap-2 px-0 py-4">
        <h3 className="px-4 text-sm font-medium">{labels.feed}</h3>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ol
            aria-live="polite"
            aria-relevant="additions"
            className="flex max-h-[32rem] flex-col overflow-y-auto"
          >
            {items.slice(0, 40).map((v) => {
              const Device = v.device ? DEVICE_ICON[v.device] : undefined
              const src = v.referrer && favicon?.(v.referrer)
              return (
                <li
                  key={v.id}
                  className="flex animate-in items-center gap-2.5 border-b px-4 py-2 text-sm duration-500 fade-in slide-in-from-top-1 last:border-b-0"
                >
                  <span className="sr-only">
                    {fillLabel(labels.row, {
                      what: v.event ?? labels.pageview,
                      page: v.page,
                      from: v.referrer || labels.direct,
                      country: v.country ?? "",
                      device: v.device ? labels[v.device] : "",
                      when: ago(v.at),
                    })}
                  </span>
                  <span aria-hidden className="w-5 text-center text-base">
                    {flagEmoji(v.country)}
                  </span>
                  <span aria-hidden className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-1.5">
                      {v.event && (
                        <MousePointerClickIcon className="size-3.5 shrink-0 text-[var(--chart-3)]" />
                      )}
                      <span className="truncate font-mono text-xs">
                        {v.event ? `${v.event} · ${v.page}` : v.page}
                      </span>
                    </span>
                    <span className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                      {src && (
                        // eslint-disable-next-line @next/next/no-img-element -- a remote favicon
                        <img
                          src={src}
                          alt=""
                          width={12}
                          height={12}
                          className="size-3 rounded-sm"
                        />
                      )}
                      <span className="truncate">
                        {v.referrer || labels.direct}
                        {v.browser && ` · ${v.browser}`}
                      </span>
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
                  >
                    {Device && <Device className="size-3.5" />}
                    <span className="w-14 text-right tabular-nums">
                      {ago(v.at)}
                    </span>
                  </span>
                </li>
              )
            })}
          </ol>
        )}
      </Card>
    </div>
  )
}
