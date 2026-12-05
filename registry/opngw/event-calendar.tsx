"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"

import {
  addDays,
  addMonths,
  daysBetween,
  endOfMonth,
  localeWeekStart,
  parseIsoDate,
  startOfMonth,
  startOfWeek,
} from "@/components/opngw/calendar"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * An event. Times are wall-clock values without a time zone: `start` is `YYYY-MM-DD` for an
 * all-day event or `YYYY-MM-DDTHH:mm` for a timed one. `end` is the last day of an all-day event
 * (inclusive) or the end time of a timed one (exclusive; one hour after `start` if missing).
 */
export interface CalendarEvent {
  id: string
  title: string
  start: string
  end?: string
  /** Inferred from `start` when it has no time. */
  allDay?: boolean
  /** One of the chart colours `var(--chart-1)` … `var(--chart-5)`; derived from `id` if missing. */
  color?: 1 | 2 | 3 | 4 | 5
  /** Makes the event a link (rendered with `linkAs`). */
  href?: string
  description?: string
  location?: string
}

/** A click on an empty spot: a day (`time` missing) or a half-hour slot in the week view. */
export interface CalendarSlot {
  date: string
  /** `HH:mm` in the week view's time grid. */
  time?: string
  allDay: boolean
}

export type EventCalendarView = "month" | "week"

/** The texts of the event calendar; `{count}` is filled in. */
export interface EventCalendarLabels {
  today: string
  previous: string
  next: string
  views: string
  month: string
  week: string
  allDay: string
  more: string
  events: string
}

export const EVENT_CALENDAR_LABELS: EventCalendarLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  views: "View",
  month: "Month",
  week: "Week",
  allDay: "All day",
  more: "+{count} more",
  events: "Events",
}

const HOUR = 48
const MAX_LANES = 3

/** Minutes since the epoch of a wall-clock `YYYY-MM-DDTHH:mm` (or a date at 00:00). */
function minutes(value: string): number {
  const date = parseIsoDate(value.slice(0, 10)) ?? new Date(0)
  const [h, m] = (value.slice(11, 16) || "00:00").split(":").map(Number)
  return date.getTime() / 60_000 + (h || 0) * 60 + (m || 0)
}

function fromMinutes(total: number): string {
  return new Date(total * 60_000).toISOString().slice(0, 16)
}

/** An event with its days and minutes worked out. */
interface Placed {
  event: CalendarEvent
  color: number
  allDay: boolean
  /** First and last day (inclusive). */
  from: string
  to: string
  /** Start and end in minutes since the epoch (timed events). */
  start: number
  end: number
}

function place(event: CalendarEvent): Placed {
  const allDay = event.allDay ?? !event.start.includes("T")
  const color =
    event.color ??
    ([...event.id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 5) + 1
  if (allDay) {
    const from = event.start.slice(0, 10)
    const to = event.end?.slice(0, 10) ?? from
    return {
      event,
      color,
      allDay,
      from,
      to: to < from ? from : to,
      start: minutes(from),
      end: minutes(addDays(to < from ? from : to, 1)),
    }
  }
  const start = minutes(event.start)
  const end = Math.max(start + 15, event.end ? minutes(event.end) : start + 60)
  return {
    event,
    color,
    allDay,
    from: event.start.slice(0, 10),
    to: fromMinutes(end - 1).slice(0, 10),
    start,
    end,
  }
}

/** A day-spanning bar in one week row. */
interface Segment {
  placed: Placed
  col: number
  span: number
  lane: number
  /** The event goes on before or after this week. */
  continuesBefore: boolean
  continuesAfter: boolean
}

/** Lays out the events that touch the week from `weekStart` in lanes. */
function lanes(events: Placed[], weekStart: string): Segment[] {
  const weekEnd = addDays(weekStart, 6)
  const touching = events
    .filter((p) => p.from <= weekEnd && p.to >= weekStart)
    .sort(
      (a, b) =>
        a.from.localeCompare(b.from) ||
        daysBetween(b.from, b.to) - daysBetween(a.from, a.to) ||
        Number(b.allDay) - Number(a.allDay) ||
        a.start - b.start
    )
  const ends: number[] = []
  return touching.map((placed) => {
    const col = Math.max(0, daysBetween(weekStart, placed.from))
    const last = Math.min(6, daysBetween(weekStart, placed.to))
    let lane = ends.findIndex((end) => end < col)
    if (lane < 0) lane = ends.length
    ends[lane] = last
    return {
      placed,
      col,
      span: last - col + 1,
      lane,
      continuesBefore: placed.from < weekStart,
      continuesAfter: placed.to > weekEnd,
    }
  })
}

/** Side-by-side columns for the timed events of one day. */
function columns(events: Placed[]) {
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end)
  const result = new Map<Placed, { col: number; cols: number }>()
  let cluster: Placed[] = []
  let ends: number[] = []
  let clusterEnd = -Infinity
  const flush = () => {
    for (const p of cluster) result.get(p)!.cols = ends.length
    cluster = []
    ends = []
  }
  for (const p of sorted) {
    if (p.start >= clusterEnd) flush()
    let col = ends.findIndex((end) => end <= p.start)
    if (col < 0) col = ends.length
    ends[col] = p.end
    cluster.push(p)
    result.set(p, { col, cols: 0 })
    clusterEnd = Math.max(clusterEnd, p.end)
  }
  flush()
  return result
}

function localNow(): string {
  const now = new Date()
  return fromMinutes(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      now.getHours(),
      now.getMinutes()
    ) / 60_000
  )
}

function subscribeMinute(listener: () => void) {
  const timer = setInterval(listener, 30_000)
  return () => clearInterval(timer)
}

/** Node and browsers differ in thin and narrow spaces; plain spaces keep hydration stable. */
const plain = (text: string) => text.replace(/[\u2009\u202f]/g, " ")

const tint = (color: number) => ({
  "--event": `var(--chart-${color})`,
})

/**
 * A team or resource calendar with a month and a week view. The month view draws all-day and
 * multi-day events as bars across the days (at most three lanes, then "+N more", which opens
 * the week) and timed events as dotted lines; the week view has an all-day row and a time grid
 * with events placed by time, side by side when they overlap, and a line at the current time.
 * Events take their colour from `var(--chart-N)`. Times are wall-clock values (see
 * `CalendarEvent`); `now` fixes the current time so server and client render the same.
 */
export function EventCalendar({
  events,
  view: viewProp,
  defaultView = "month",
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  now: nowProp,
  weekStartsOn,
  locale = "en-US",
  dayStartHour = 7,
  onEventClick,
  onSlotClick,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
  weekClassName,
}: {
  events: CalendarEvent[]
  view?: EventCalendarView
  defaultView?: EventCalendarView
  onViewChange?: (view: EventCalendarView) => void
  /** Any day of the month or week shown (`YYYY-MM-DD`); controlled. */
  date?: string
  /** Defaults to the day of `now`. */
  defaultDate?: string
  onDateChange?: (date: string) => void
  /** The current time as `YYYY-MM-DDTHH:mm`; defaults to the browser's clock (after hydration). */
  now?: string
  /** 0 = Sunday … 6 = Saturday; defaults to the first day of the week in `locale`. */
  weekStartsOn?: number
  locale?: string
  /** The hour the week view scrolls to first. */
  dayStartHour?: number
  onEventClick?: (event: CalendarEvent) => void
  onSlotClick?: (slot: CalendarSlot) => void
  linkAs?: React.ElementType
  labels?: Partial<EventCalendarLabels>
  className?: string
  /** Height of the week view's time grid; defaults to 36rem. */
  weekClassName?: string
}) {
  const labels = { ...EVENT_CALENDAR_LABELS, ...custom }
  const clock = React.useSyncExternalStore(
    subscribeMinute,
    localNow,
    () => undefined
  )
  const now = nowProp ?? clock
  const firstDay = weekStartsOn ?? localeWeekStart(locale)
  const [innerView, setInnerView] = React.useState(defaultView)
  const view = viewProp ?? innerView
  const [innerDate, setInnerDate] = React.useState(
    () => defaultDate ?? (now ?? localNow()).slice(0, 10)
  )
  const date = dateProp ?? innerDate
  const today = now?.slice(0, 10)
  const placed = events.map(place)

  function setView(next: EventCalendarView) {
    if (viewProp === undefined) setInnerView(next)
    onViewChange?.(next)
  }
  function setDate(next: string) {
    if (dateProp === undefined) setInnerDate(next)
    onDateChange?.(next)
  }
  function shift(direction: 1 | -1) {
    setDate(
      view === "month"
        ? addMonths(date, direction)
        : addDays(date, 7 * direction)
    )
  }

  const weekStart = startOfWeek(date, firstDay)
  const monthTitle = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  const rangeTitle = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
  const span = (from: string, to: string) =>
    plain(
      rangeTitle.formatRange(
        parseIsoDate(from) as Date,
        parseIsoDate(to) as Date
      )
    )
  const title =
    view === "month"
      ? monthTitle.format(parseIsoDate(date))
      : span(weekStart, addDays(weekStart, 6))
  const time = new Intl.DateTimeFormat(locale ?? "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  })
  const formatTime = (total: number) =>
    plain(time.format(new Date(total * 60_000)))
  const fullDate = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "full",
    timeZone: "UTC",
  })
  const describe = (p: Placed) => {
    if (p.allDay) {
      return p.from === p.to
        ? `${p.event.title}, ${labels.allDay}`
        : `${p.event.title}, ${span(p.from, p.to)}`
    }
    return `${p.event.title}, ${formatTime(p.start)} – ${formatTime(p.end)}`
  }

  const chip = (p: Placed, children: React.ReactNode, chipClass: string) => {
    const props = {
      "aria-label": describe(p),
      title: describe(p),
      style: tint(p.color) as React.CSSProperties,
      className: cn(
        "pointer-events-auto min-w-0 overflow-hidden text-left text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
        chipClass
      ),
      onClick: () => onEventClick?.(p.event),
    }
    return p.event.href ? (
      <LinkAs href={p.event.href} {...props}>
        {children}
      </LinkAs>
    ) : (
      <button type="button" {...props}>
        {children}
      </button>
    )
  }

  const bar = (segment: Segment, compact: boolean) => {
    const p = segment.placed
    const filled = p.allDay || p.from !== p.to
    return chip(
      p,
      filled ? (
        <span className="block truncate px-1.5 leading-5 font-medium">
          {p.event.title}
        </span>
      ) : (
        <span className="flex items-center gap-1 px-1 leading-5">
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-(--event)"
          />
          {!compact && (
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {formatTime(p.start)}
            </span>
          )}
          <span className="truncate">{p.event.title}</span>
        </span>
      ),
      cn(
        "mx-0.5 h-5 rounded-sm",
        filled
          ? "bg-[color-mix(in_oklab,var(--event)_22%,var(--card))] text-foreground hover:bg-[color-mix(in_oklab,var(--event)_32%,var(--card))]"
          : "hover:bg-muted",
        segment.continuesBefore && "-ml-px rounded-l-none",
        segment.continuesAfter && "-mr-px rounded-r-none"
      )
    )
  }

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setDate(today ?? date)}
      >
        {labels.today}
      </Button>
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.previous}
          title={labels.previous}
          onClick={() => shift(-1)}
        >
          <ChevronLeftIcon aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={labels.next}
          title={labels.next}
          onClick={() => shift(1)}
        >
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
      <h2
        aria-live="polite"
        className="min-w-0 flex-1 truncate text-sm font-semibold"
      >
        {title}
      </h2>
      <div
        role="group"
        aria-label={labels.views}
        className="flex rounded-lg bg-muted p-0.5"
      >
        {(["month", "week"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
              view === v && "bg-background text-foreground shadow-sm"
            )}
          >
            {labels[v]}
          </button>
        ))}
      </div>
    </div>
  )

  const weekdayFormat = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "short",
    timeZone: "UTC",
  })
  const dayNumber = new Intl.DateTimeFormat(locale ?? "en-US", {
    day: "numeric",
    timeZone: "UTC",
  })
  const days = (start: string) =>
    Array.from({ length: 7 }, (_, i) => addDays(start, i))

  let body: React.ReactNode
  if (view === "month") {
    const gridStart = startOfWeek(startOfMonth(date), firstDay)
    const weeks = Math.ceil((daysBetween(gridStart, endOfMonth(date)) + 1) / 7)
    body = (
      <div role="table" aria-label={title} className="flex flex-col">
        <div role="row" className="grid grid-cols-7 border-b">
          {days(gridStart).map((d) => (
            <div
              key={d}
              role="columnheader"
              className="px-2 py-1.5 text-xs font-medium text-muted-foreground"
            >
              {weekdayFormat.format(parseIsoDate(d))}
            </div>
          ))}
        </div>
        {Array.from({ length: weeks }, (_, w) => {
          const start = addDays(gridStart, w * 7)
          const segments = lanes(placed, start)
          const shown = segments.filter((s) => s.lane < MAX_LANES)
          const hiddenPerDay = days(start).map(
            (_, i) =>
              segments.filter(
                (s) => s.lane >= MAX_LANES && s.col <= i && s.col + s.span > i
              ).length
          )
          return (
            <div
              key={start}
              role="row"
              className="relative grid min-h-32 grid-cols-7 border-b last:border-b-0"
            >
              {days(start).map((d, i) => {
                const outside = d.slice(0, 7) !== date.slice(0, 7)
                return (
                  <div
                    key={d}
                    role="cell"
                    className={cn(
                      "border-r p-1 last:border-r-0",
                      outside && "bg-muted/40",
                      i === 6 && "border-r-0"
                    )}
                  >
                    <button
                      type="button"
                      aria-label={fullDate.format(parseIsoDate(d))}
                      aria-current={d === today ? "date" : undefined}
                      onClick={() => onSlotClick?.({ date: d, allDay: true })}
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-xs tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                        outside && "text-muted-foreground",
                        d === today &&
                          "bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                      )}
                    >
                      {dayNumber.format(parseIsoDate(d))}
                    </button>
                  </div>
                )
              })}
              <div className="pointer-events-none absolute inset-x-0 top-8 grid grid-cols-7 content-start gap-y-0.5">
                {shown.map((s) => (
                  <div
                    key={s.placed.event.id}
                    className="flex min-w-0 flex-col"
                    style={{
                      gridColumn: `${s.col + 1} / span ${s.span}`,
                      gridRow: s.lane + 1,
                    }}
                  >
                    {bar(s, false)}
                  </div>
                ))}
                {hiddenPerDay.map((count, i) =>
                  count > 0 ? (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setDate(addDays(start, i))
                        setView("week")
                      }}
                      className="pointer-events-auto mx-0.5 truncate rounded-sm px-1 text-left text-xs leading-5 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      style={{ gridColumn: i + 1, gridRow: MAX_LANES + 1 }}
                    >
                      {labels.more.replace("{count}", String(count))}
                    </button>
                  ) : null
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  } else {
    const week = days(weekStart)
    // Timed events shorter than a day go into the time grid, the rest into the all-day row.
    const timed = placed.filter((p) => !p.allDay && p.end - p.start < 24 * 60)
    const allDay = lanes(
      placed.filter((p) => !timed.includes(p)),
      weekStart
    )
    const allDayLanes = Math.max(1, ...allDay.map((s) => s.lane + 1))
    const hourLabel = new Intl.DateTimeFormat(locale ?? "en-US", {
      hour: "numeric",
      timeZone: "UTC",
    })
    const nowMinutes = now ? minutes(now) : undefined
    body = (
      <WeekScroller
        className={weekClassName ?? "h-[36rem]"}
        scrollTo={dayStartHour * HOUR}
      >
        <div className="sticky top-0 z-20 bg-card">
          <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b">
            <div />
            {week.map((d) => (
              <button
                key={d}
                type="button"
                aria-label={fullDate.format(parseIsoDate(d))}
                aria-current={d === today ? "date" : undefined}
                onClick={() => onSlotClick?.({ date: d, allDay: true })}
                className="flex flex-col items-center gap-0.5 border-l py-1.5 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="text-xs text-muted-foreground">
                  {weekdayFormat.format(parseIsoDate(d))}
                </span>
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-sm font-medium tabular-nums",
                    d === today && "bg-primary text-primary-foreground"
                  )}
                >
                  {dayNumber.format(parseIsoDate(d))}
                </span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] border-b">
            <div className="px-1 py-1 text-right text-[11px] text-muted-foreground">
              {labels.allDay}
            </div>
            <div
              className="grid grid-cols-7 content-start gap-y-0.5 border-l py-0.5"
              style={{ minHeight: allDayLanes * 22 + 4 }}
            >
              {allDay.map((s) => (
                <div
                  key={s.placed.event.id}
                  className="flex min-w-0 flex-col"
                  style={{
                    gridColumn: `${s.col + 1} / span ${s.span}`,
                    gridRow: s.lane + 1,
                  }}
                >
                  {bar(s, true)}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          className="relative grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]"
          style={{ height: 24 * HOUR }}
        >
          <div aria-hidden className="relative">
            {Array.from({ length: 23 }, (_, h) => (
              <span
                key={h}
                className="absolute right-2 -translate-y-1/2 text-[11px] text-muted-foreground tabular-nums"
                style={{ top: (h + 1) * HOUR }}
              >
                {plain(hourLabel.format(new Date(Date.UTC(2026, 0, 1, h + 1))))}
              </span>
            ))}
          </div>
          {week.map((d) => {
            const dayStart = minutes(d)
            const dayEnd = dayStart + 24 * 60
            const todays = timed.filter(
              (p) => p.start < dayEnd && p.end > dayStart
            )
            const layout = columns(todays)
            return (
              <div
                key={d}
                role="group"
                aria-label={fullDate.format(parseIsoDate(d))}
                className={cn(
                  "relative border-l bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(var(--hour)-1px),var(--border)_calc(var(--hour)-1px),var(--border)_var(--hour))]",
                  d === today && "bg-primary/[0.03]"
                )}
                style={{ "--hour": `${HOUR}px` } as React.CSSProperties}
                onClick={(event) => {
                  if (event.target !== event.currentTarget) return
                  const y = event.nativeEvent.offsetY
                  const half = Math.max(
                    0,
                    Math.min(47, Math.floor(y / (HOUR / 2)))
                  )
                  const hh = String(Math.floor(half / 2)).padStart(2, "0")
                  const mm = half % 2 ? "30" : "00"
                  onSlotClick?.({ date: d, time: `${hh}:${mm}`, allDay: false })
                }}
              >
                {todays.map((p) => {
                  const from = Math.max(p.start, dayStart) - dayStart
                  const to = Math.min(p.end, dayEnd) - dayStart
                  const { col, cols } = layout.get(p)!
                  return (
                    <div
                      key={p.event.id}
                      className="absolute flex p-px"
                      style={{
                        top: (from / 60) * HOUR,
                        height: Math.max(20, ((to - from) / 60) * HOUR),
                        left: `${(col / cols) * 100}%`,
                        width: `${100 / cols}%`,
                      }}
                    >
                      {chip(
                        p,
                        <>
                          <span className="block truncate font-medium">
                            {p.event.title}
                          </span>
                          {to - from >= 45 && (
                            <span className="block truncate text-muted-foreground tabular-nums">
                              {formatTime(p.start)} – {formatTime(p.end)}
                            </span>
                          )}
                        </>,
                        "flex-1 rounded-md border border-[color-mix(in_oklab,var(--event)_45%,transparent)] bg-[color-mix(in_oklab,var(--event)_18%,var(--card))] px-1.5 py-0.5 leading-4 text-foreground hover:bg-[color-mix(in_oklab,var(--event)_28%,var(--card))]"
                      )}
                    </div>
                  )
                })}
                {nowMinutes !== undefined &&
                  nowMinutes >= dayStart &&
                  nowMinutes < dayEnd && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-destructive"
                      style={{ top: ((nowMinutes - dayStart) / 60) * HOUR }}
                    >
                      <span className="absolute -top-1 -left-1 size-2.5 rounded-full bg-destructive" />
                    </div>
                  )}
              </div>
            )
          })}
        </div>
      </WeekScroller>
    )
  }

  return (
    <section
      data-slot="event-calendar"
      aria-label={labels.events}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border bg-card",
        className
      )}
    >
      {toolbar}
      {body}
    </section>
  )
}

/** The week view's scroll area; scrolls to `scrollTo` pixels when it mounts. */
function WeekScroller({
  scrollTo,
  className,
  children,
}: {
  scrollTo: number
  className?: string
  children: React.ReactNode
}) {
  const [initial] = React.useState(scrollTo)
  const scroll = React.useCallback(
    (element: HTMLDivElement | null) => {
      if (element) element.scrollTop = initial
    },
    [initial]
  )
  return (
    <div
      ref={scroll}
      className={cn(
        "[scrollbar-gutter:stable] overflow-x-hidden overflow-y-auto",
        className
      )}
    >
      {children}
    </div>
  )
}
