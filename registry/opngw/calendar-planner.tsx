"use client"

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  PanelLeftIcon,
  PlusIcon,
  RepeatIcon,
  VideoIcon,
} from "lucide-react"
import * as React from "react"

import {
  addDays,
  addMonths,
  DAY,
  dateKey,
  expandEvents,
  type GwCalendar,
  type GwEvent,
  type GwOccurrence,
  itemColor,
  sameDay,
  startOfDay,
  startOfWeek,
} from "@/components/opngw/groupware-shared"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export type CalendarPlannerView = "day" | "week" | "month" | "agenda" | "year"

export interface CalendarPlannerLabels {
  calendar: string
  today: string
  previous: string
  next: string
  newEvent: string
  views: Record<CalendarPlannerView, string>
  calendars: string
  allDay: string
  more: string
  noEvents: string
  repeats: string
  miniMonth: string
  week: string
}

export const CALENDAR_PLANNER_LABELS: CalendarPlannerLabels = {
  calendar: "Calendar",
  today: "Today",
  previous: "Previous",
  next: "Next",
  newEvent: "New event",
  views: {
    day: "Day",
    week: "Week",
    month: "Month",
    agenda: "Agenda",
    year: "Year",
  },
  calendars: "Calendars",
  allDay: "All day",
  more: "+{n} more",
  noEvents: "No events in this period.",
  repeats: "Repeats",
  miniMonth: "Pick a date",
  week: "Week {n}",
}

const HOUR = 48
const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))

let minute = 0
function readMinute() {
  const m = Math.floor(Date.now() / 60_000)
  if (m !== minute) minute = m
  return minute * 60_000
}
function subscribeMinute(fn: () => void) {
  const t = setInterval(fn, 30_000)
  return () => clearInterval(t)
}

/** ISO week number. */
function isoWeek(date: Date) {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  )
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const year = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - year.getTime()) / DAY + 1) / 7)
}

/** The visible range of a view around `date`. */
export function calendarRange(
  view: CalendarPlannerView,
  date: Date,
  weekStartsOn = 1
): [Date, Date] {
  const d = startOfDay(date)
  switch (view) {
    case "day":
      return [d, addDays(d, 1)]
    case "week": {
      const s = startOfWeek(d, weekStartsOn)
      return [s, addDays(s, 7)]
    }
    case "month": {
      const s = startOfWeek(
        new Date(d.getFullYear(), d.getMonth(), 1),
        weekStartsOn
      )
      return [s, addDays(s, 42)]
    }
    case "agenda":
      return [d, addDays(d, 30)]
    case "year":
      return [
        new Date(d.getFullYear(), 0, 1),
        new Date(d.getFullYear() + 1, 0, 1),
      ]
  }
}

/** Lays out overlapping timed occurrences of one day into columns. */
function layoutDay(items: GwOccurrence[]) {
  const sorted = [...items].sort(
    (a, b) =>
      a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime()
  )
  const out: { item: GwOccurrence; col: number; cols: number }[] = []
  let cluster: typeof out = []
  let clusterEnd = 0
  const flush = () => {
    const cols = Math.max(1, ...cluster.map((c) => c.col + 1))
    cluster.forEach((c) => (c.cols = cols))
    out.push(...cluster)
    cluster = []
  }
  for (const item of sorted) {
    if (cluster.length && item.start.getTime() >= clusterEnd) flush()
    const used = new Set(
      cluster.filter((c) => c.item.end > item.start).map((c) => c.col)
    )
    let col = 0
    while (used.has(col)) col++
    cluster.push({ item, col, cols: 1 })
    clusterEnd = Math.max(clusterEnd, item.end.getTime())
  }
  flush()
  return out
}

/** A small month grid to pick a date; days with events get a dot. */
export function MiniMonth({
  month,
  onMonthChange,
  selected,
  onSelect,
  marked,
  weekStartsOn = 1,
  now,
  locale,
  labels: custom,
  className,
}: {
  /** Any date in the shown month. */
  month: Date
  onMonthChange?: (month: Date) => void
  selected?: Date
  onSelect?: (date: Date) => void
  /** `YYYY-MM-DD` keys with events. */
  marked?: Set<string>
  weekStartsOn?: number
  now?: number | null
  locale?: string
  labels?: Partial<CalendarPlannerLabels>
  className?: string
}) {
  const labels = { ...CALENDAR_PLANNER_LABELS, ...custom }
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = startOfWeek(first, weekStartsOn)
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))
  const today = now != null ? new Date(now) : undefined
  return (
    <div className={cn("flex flex-col gap-1 text-xs", className)}>
      <div className="flex items-center justify-between">
        <span className="pl-1 text-sm font-medium">
          {new Intl.DateTimeFormat(locale ?? "en-US", {
            month: "long",
            year: "numeric",
          }).format(first)}
        </span>
        {onMonthChange ? (
          <span className="flex">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.previous}
              onClick={() => onMonthChange(addMonths(first, -1))}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels.next}
              onClick={() => onMonthChange(addMonths(first, 1))}
            >
              <ChevronRightIcon />
            </Button>
          </span>
        ) : null}
      </div>
      <div
        role="grid"
        aria-label={labels.miniMonth}
        className="grid grid-cols-7 gap-y-0.5 text-center"
      >
        <div role="row" className="contents">
          {days.slice(0, 7).map((d) => (
            <span
              key={d.getDay()}
              role="columnheader"
              className="py-1 text-muted-foreground"
            >
              {new Intl.DateTimeFormat(locale ?? "en-US", {
                weekday: "narrow",
              }).format(d)}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, w) => (
          <div role="row" key={w} className="contents">
            {days.slice(w * 7, w * 7 + 7).map((d) => {
              const inMonth = d.getMonth() === first.getMonth()
              const isSelected = selected && sameDay(d, selected)
              const isToday = today && sameDay(d, today)
              return (
                <button
                  key={d.toISOString()}
                  type="button"
                  role="gridcell"
                  aria-selected={!!isSelected}
                  aria-label={new Intl.DateTimeFormat(locale ?? "en-US", {
                    dateStyle: "full",
                  }).format(d)}
                  onClick={() => onSelect?.(d)}
                  className={cn(
                    "relative mx-auto grid size-7 place-items-center rounded-full tabular-nums hover:bg-muted",
                    !inMonth && "text-muted-foreground/50",
                    isToday && "font-semibold text-primary",
                    isSelected &&
                      "bg-primary text-primary-foreground hover:bg-primary"
                  )}
                >
                  {d.getDate()}
                  {marked?.has(dateKey(d)) && !isSelected ? (
                    <span className="absolute bottom-0.5 size-1 rounded-full bg-current opacity-60" />
                  ) : null}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * A calendar with day, week, month, agenda and year views over several colour-coded calendars
 * (visibility toggles in the sidebar) and a mini-month navigator. Recurring events (RRULE) are
 * expanded for the visible range. Click an event to open it, an empty slot or day to create one.
 */
export function CalendarPlanner({
  events,
  calendars,
  onCalendarToggle,
  view: viewProp,
  defaultView = "week",
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  onSelectEvent,
  onCreate,
  weekStartsOn = 1,
  showSidebar = true,
  sidebarExtra,
  locale,
  now: fixedNow,
  labels: custom,
  className,
}: {
  events: GwEvent[]
  calendars: GwCalendar[]
  /** Shows or hides a calendar. */
  onCalendarToggle?: (id: string, visible: boolean) => void
  view?: CalendarPlannerView
  defaultView?: CalendarPlannerView
  onViewChange?: (view: CalendarPlannerView) => void
  /** The focused date. */
  date?: Date
  defaultDate?: Date
  onDateChange?: (date: Date) => void
  onSelectEvent?: (occurrence: GwOccurrence) => void
  /** A click on an empty slot (30 minutes) or an empty day (all day). */
  onCreate?: (slot: { start: Date; end: Date; allDay: boolean }) => void
  weekStartsOn?: number
  showSidebar?: boolean
  /** More sidebar content below the calendars (e.g. task lists). */
  sidebarExtra?: React.ReactNode
  locale?: string
  /** A fixed "now" (tests, screenshots). */
  now?: Date | string
  labels?: Partial<CalendarPlannerLabels>
  className?: string
}) {
  const labels: CalendarPlannerLabels = {
    ...CALENDAR_PLANNER_LABELS,
    ...custom,
    views: { ...CALENDAR_PLANNER_LABELS.views, ...custom?.views },
  }
  const live = React.useSyncExternalStore(
    subscribeMinute,
    readMinute,
    () => null
  )
  const now = fixedNow !== undefined ? new Date(fixedNow).getTime() : live
  const [viewState, setViewState] = React.useState(defaultView)
  const view = viewProp ?? viewState
  const [dateState, setDateState] = React.useState(
    () => defaultDate ?? new Date(fixedNow ?? Date.UTC(2026, 0, 1))
  )
  const date = dateProp ?? dateState
  const [miniMonth, setMiniMonth] = React.useState<Date>()
  const setView = (v: CalendarPlannerView) => {
    setViewState(v)
    onViewChange?.(v)
  }
  const setDate = (d: Date) => {
    setDateState(d)
    setMiniMonth(undefined)
    onDateChange?.(d)
  }
  const visibleIds = new Set(
    calendars.filter((c) => c.visible !== false).map((c) => c.id)
  )
  const shown = events.filter((e) => visibleIds.has(e.calendarId))
  const [from, to] = calendarRange(view, date, weekStartsOn)
  const occurrences = expandEvents(shown, from, to)
  const colorOf = (calendarId: string) => {
    const i = calendars.findIndex((c) => c.id === calendarId)
    return itemColor(calendars[i], Math.max(0, i))
  }
  const fmt = (o: Intl.DateTimeFormatOptions, d: Date) =>
    new Intl.DateTimeFormat(locale ?? "en-US", o).format(d)
  const time = (d: Date) => fmt({ hour: "numeric", minute: "2-digit" }, d)

  const step = (dir: number) => {
    const d =
      view === "day"
        ? addDays(date, dir)
        : view === "week"
          ? addDays(date, 7 * dir)
          : view === "agenda"
            ? addDays(date, 30 * dir)
            : view === "year"
              ? new Date(date.getFullYear() + dir, date.getMonth(), 1)
              : addMonths(date, dir)
    setDate(d)
  }
  const title =
    view === "day"
      ? fmt({ dateStyle: "full" }, date)
      : view === "year"
        ? String(date.getFullYear())
        : view === "week"
          ? `${fmt({ month: "long", year: "numeric" }, from)} · ${fill(labels.week, { n: isoWeek(from) })}`
          : fmt({ month: "long", year: "numeric" }, date)

  const chip = (o: GwOccurrence, compact = false) => (
    <button
      key={o.key}
      type="button"
      onClick={(event) => {
        event.stopPropagation()
        onSelectEvent?.(o)
      }}
      title={`${o.event.title}${o.event.allDay ? "" : ` · ${time(o.start)}`}`}
      className={cn(
        "flex w-full min-w-0 items-center gap-1 rounded px-1.5 text-left text-xs leading-5 hover:brightness-95",
        o.event.availability === "free" && "opacity-70"
      )}
      style={{
        backgroundColor: o.event.allDay
          ? `color-mix(in oklab, ${colorOf(o.event.calendarId)} 22%, transparent)`
          : undefined,
      }}
    >
      {!o.event.allDay ? (
        <span
          className="size-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: colorOf(o.event.calendarId) }}
        />
      ) : null}
      {!o.event.allDay && !compact ? (
        <span className="shrink-0 text-muted-foreground tabular-nums">
          {time(o.start)}
        </span>
      ) : null}
      <span className="truncate font-medium">{o.event.title}</span>
    </button>
  )

  const timeGrid = (days: Date[]) => {
    const allDay = occurrences.filter(
      (o) => o.event.allDay || o.end.getTime() - o.start.getTime() >= DAY
    )
    const timed = occurrences.filter((o) => !allDay.includes(o))
    const nowDate = now != null ? new Date(now) : undefined
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className="grid border-b"
          style={{
            gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0,1fr))`,
          }}
        >
          <span />
          {days.map((d) => (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => {
                setDate(d)
                setView("day")
              }}
              className={cn(
                "flex flex-col items-center py-1.5 text-xs hover:bg-muted/50",
                nowDate && sameDay(d, nowDate) && "text-primary"
              )}
            >
              <span className="text-muted-foreground">
                {fmt({ weekday: "short" }, d)}
              </span>
              <span className="text-lg leading-6 font-semibold tabular-nums">
                {d.getDate()}
              </span>
            </button>
          ))}
          <span className="self-center pr-2 text-right text-[10px] text-muted-foreground">
            {labels.allDay}
          </span>
          {days.map((d) => (
            <div
              key={d.toISOString()}
              className="flex min-h-7 flex-col gap-0.5 border-l p-0.5"
              onClick={() =>
                onCreate?.({
                  start: startOfDay(d),
                  end: addDays(startOfDay(d), 1),
                  allDay: true,
                })
              }
            >
              {allDay
                .filter(
                  (o) =>
                    o.start < addDays(startOfDay(d), 1) && o.end > startOfDay(d)
                )
                .map((o) => chip(o, true))}
            </div>
          ))}
        </div>
        <div
          className="relative min-h-0 flex-1 overflow-y-auto"
          ref={(node) => {
            if (node && !node.dataset.scrolled) {
              node.dataset.scrolled = "1"
              node.scrollTop = HOUR * 7.5
            }
          }}
        >
          <div
            className="relative grid"
            style={{
              gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0,1fr))`,
              height: HOUR * 24,
            }}
          >
            <div className="relative">
              {Array.from({ length: 23 }, (_, h) => (
                <span
                  key={h}
                  className="absolute right-2 -translate-y-1/2 text-[10px] text-muted-foreground tabular-nums"
                  style={{ top: (h + 1) * HOUR }}
                >
                  {fmt({ hour: "numeric" }, new Date(2026, 0, 1, h + 1))}
                </span>
              ))}
            </div>
            {days.map((d) => {
              const dayStart = startOfDay(d)
              const items = layoutDay(
                timed.filter(
                  (o) => o.start < addDays(dayStart, 1) && o.end > dayStart
                )
              )
              return (
                <div
                  key={d.toISOString()}
                  className="relative border-l bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_47px,var(--border)_47px,var(--border)_48px)]"
                  onClick={(event) => {
                    if (!onCreate) return
                    const rect = event.currentTarget.getBoundingClientRect()
                    const minutes =
                      Math.floor(((event.clientY - rect.top) / HOUR) * 2) * 30
                    const start = new Date(
                      dayStart.getTime() + minutes * 60_000
                    )
                    onCreate({
                      start,
                      end: new Date(start.getTime() + 30 * 60_000),
                      allDay: false,
                    })
                  }}
                >
                  {items.map(({ item, col, cols }) => {
                    const s = Math.max(item.start.getTime(), dayStart.getTime())
                    const e = Math.min(
                      item.end.getTime(),
                      addDays(dayStart, 1).getTime()
                    )
                    const top = ((s - dayStart.getTime()) / 3_600_000) * HOUR
                    const height = Math.max(
                      20,
                      ((e - s) / 3_600_000) * HOUR - 2
                    )
                    const color = colorOf(item.event.calendarId)
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          onSelectEvent?.(item)
                        }}
                        className="absolute flex flex-col overflow-hidden rounded-md border px-1.5 py-0.5 text-left text-xs hover:z-10 hover:shadow-md"
                        style={{
                          top,
                          height,
                          left: `calc(${(col / cols) * 100}% + 1px)`,
                          width: `calc(${100 / cols}% - 3px)`,
                          borderColor: `color-mix(in oklab, ${color} 45%, transparent)`,
                          backgroundColor: `color-mix(in oklab, ${color} 18%, var(--background))`,
                          opacity:
                            item.event.availability === "free" ? 0.75 : 1,
                        }}
                      >
                        <span className="truncate font-medium">
                          {item.event.title}
                        </span>
                        {height > 30 ? (
                          <span className="truncate text-muted-foreground">
                            {time(item.start)} – {time(item.end)}
                          </span>
                        ) : null}
                        {height > 48 && item.event.location ? (
                          <span className="truncate text-muted-foreground">
                            {item.event.location}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                  {nowDate && sameDay(d, nowDate) ? (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-red-500 before:absolute before:-top-1 before:-left-1 before:size-2.5 before:rounded-full before:bg-red-500"
                      style={{
                        top:
                          ((nowDate.getTime() - dayStart.getTime()) /
                            3_600_000) *
                          HOUR,
                      }}
                    />
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const monthGrid = () => {
    const days = Array.from({ length: 42 }, (_, i) => addDays(from, i))
    const nowDate = now != null ? new Date(now) : undefined
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="grid grid-cols-7 border-b text-center text-xs text-muted-foreground">
          {days.slice(0, 7).map((d) => (
            <span key={d.getDay()} className="py-1.5">
              {fmt({ weekday: "short" }, d)}
            </span>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
          {days.map((d) => {
            const items = occurrences.filter(
              (o) => o.start < addDays(d, 1) && o.end > d
            )
            const inMonth = d.getMonth() === date.getMonth()
            return (
              <div
                key={d.toISOString()}
                onClick={() =>
                  onCreate?.({ start: d, end: addDays(d, 1), allDay: true })
                }
                className={cn(
                  "flex min-h-0 flex-col gap-0.5 overflow-hidden border-r border-b p-1",
                  !inMonth && "bg-muted/30 text-muted-foreground"
                )}
              >
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    setDate(d)
                    setView("day")
                  }}
                  className={cn(
                    "grid size-6 place-items-center self-start rounded-full text-xs tabular-nums hover:bg-muted",
                    nowDate &&
                      sameDay(d, nowDate) &&
                      "bg-primary text-primary-foreground hover:bg-primary"
                  )}
                >
                  {d.getDate()}
                </button>
                {items.slice(0, 3).map((o) => chip(o, true))}
                {items.length > 3 ? (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setDate(d)
                      setView("day")
                    }}
                    className="px-1.5 text-left text-xs text-muted-foreground hover:text-foreground"
                  >
                    {fill(labels.more, { n: items.length - 3 })}
                  </button>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const agenda = () => {
    const byDay = new Map<string, GwOccurrence[]>()
    for (const o of occurrences) {
      const k = dateKey(o.start < from ? from : o.start)
      byDay.set(k, [...(byDay.get(k) ?? []), o])
    }
    if (!byDay.size)
      return (
        <p className="p-8 text-center text-sm text-muted-foreground">
          {labels.noEvents}
        </p>
      )
    return (
      <ol className="min-h-0 flex-1 divide-y overflow-y-auto">
        {[...byDay.entries()].map(([k, items]) => {
          const d = new Date(`${k}T00:00`)
          return (
            <li
              key={k}
              className="grid gap-3 px-4 py-3 sm:grid-cols-[8rem_1fr]"
            >
              <div className="text-sm">
                <span className="font-semibold">
                  {fmt({ weekday: "short", day: "numeric" }, d)}
                </span>{" "}
                <span className="text-muted-foreground">
                  {fmt({ month: "short" }, d)}
                </span>
              </div>
              <ul className="flex flex-col gap-1">
                {items.map((o) => (
                  <li key={o.key}>
                    <button
                      type="button"
                      onClick={() => onSelectEvent?.(o)}
                      className="flex w-full items-start gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                    >
                      <span
                        className="mt-1.5 size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: colorOf(o.event.calendarId) }}
                      />
                      <span className="w-28 shrink-0 text-muted-foreground tabular-nums">
                        {o.event.allDay
                          ? labels.allDay
                          : `${time(o.start)} – ${time(o.end)}`}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="flex items-center gap-1.5 font-medium">
                          {o.event.title}
                          {o.event.rrule ? (
                            <RepeatIcon
                              aria-label={labels.repeats}
                              className="size-3.5 text-muted-foreground"
                            />
                          ) : null}
                        </span>
                        {o.event.location || o.event.videoUrl ? (
                          <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                            {o.event.videoUrl ? (
                              <VideoIcon className="size-3" />
                            ) : (
                              <MapPinIcon className="size-3" />
                            )}
                            {o.event.location ?? o.event.videoUrl}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
    )
  }

  const year = () => {
    const marked = new Set(occurrences.map((o) => dateKey(o.start)))
    return (
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, m) => (
          <MiniMonth
            key={m}
            month={new Date(date.getFullYear(), m, 1)}
            marked={marked}
            weekStartsOn={weekStartsOn}
            now={now}
            locale={locale}
            labels={labels}
            onSelect={(d) => {
              setDate(d)
              setView("day")
            }}
          />
        ))}
      </div>
    )
  }

  const weekDays =
    view === "day"
      ? [startOfDay(date)]
      : Array.from({ length: 7 }, (_, i) => addDays(from, i))
  const markedMonth = new Set(
    expandEvents(
      shown,
      ...calendarRange("month", miniMonth ?? date, weekStartsOn)
    ).map((o) => dateKey(o.start))
  )

  // The sidebar (new event, mini month, calendars): a column from lg, a sheet below.
  const sidebarBody = (
    <>
      {onCreate ? (
        <Button
          onClick={() => {
            const start = new Date(startOfDay(date).getTime() + 9 * 3_600_000)
            onCreate({
              start,
              end: new Date(start.getTime() + 3_600_000),
              allDay: false,
            })
          }}
          className="justify-start"
        >
          <PlusIcon /> {labels.newEvent}
        </Button>
      ) : null}
      <MiniMonth
        month={miniMonth ?? date}
        onMonthChange={setMiniMonth}
        selected={date}
        onSelect={setDate}
        marked={markedMonth}
        weekStartsOn={weekStartsOn}
        now={now}
        locale={locale}
        labels={labels}
      />
      <section className="flex flex-col gap-1">
        <h3 className="px-1 text-xs font-medium text-muted-foreground">
          {labels.calendars}
        </h3>
        <ul className="flex flex-col">
          {calendars.map((c, i) => (
            <li key={c.id}>
              <label className="flex items-center gap-2.5 rounded-md px-1 py-1.5 text-sm hover:bg-muted">
                <Checkbox
                  checked={c.visible !== false}
                  onCheckedChange={(v) => onCalendarToggle?.(c.id, !!v)}
                  style={{
                    backgroundColor:
                      c.visible !== false ? itemColor(c, i) : undefined,
                    borderColor: itemColor(c, i),
                  }}
                />
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                {c.owner ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {c.owner}
                  </span>
                ) : null}
              </label>
            </li>
          ))}
        </ul>
      </section>
      {sidebarExtra}
    </>
  )

  return (
    <div
      className={cn("@container/planner flex min-h-0", className)}
      aria-label={labels.calendar}
      role="region"
    >
      {showSidebar ? (
        <aside className="hidden w-60 shrink-0 flex-col gap-5 overflow-y-auto border-r p-3 lg:flex">
          {sidebarBody}
        </aside>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          {showSidebar ? (
            <Sheet>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={labels.calendars}
                    className="lg:hidden"
                  />
                }
              >
                <PanelLeftIcon />
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-72 gap-5 overflow-y-auto p-3 pt-12"
              >
                <SheetTitle className="sr-only">{labels.calendars}</SheetTitle>
                {sidebarBody}
              </SheetContent>
            </Sheet>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDate(new Date(now ?? Date.now()))}
          >
            {labels.today}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.previous}
            onClick={() => step(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.next}
            onClick={() => step(1)}
          >
            <ChevronRightIcon />
          </Button>
          <h2
            aria-live="polite"
            className="min-w-0 flex-1 truncate font-semibold @lg/planner:min-w-40"
          >
            {title}
          </h2>
          {/* Narrow: the views as a select, so the toolbar stays one row. */}
          <NativeSelect
            size="sm"
            aria-label={labels.calendar}
            value={view}
            onChange={(e) =>
              setView(e.currentTarget.value as CalendarPlannerView)
            }
            className="w-auto @2xl/planner:hidden"
          >
            {(Object.keys(labels.views) as CalendarPlannerView[]).map((v) => (
              <NativeSelectOption key={v} value={v}>
                {labels.views[v]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <div
            role="group"
            aria-label={labels.calendar}
            className="hidden rounded-lg border p-0.5 @2xl/planner:flex"
          >
            {(Object.keys(labels.views) as CalendarPlannerView[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium",
                  view === v
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {labels.views[v]}
              </button>
            ))}
          </div>
        </div>
        {view === "day" || view === "week"
          ? timeGrid(weekDays)
          : view === "month"
            ? monthGrid()
            : view === "agenda"
              ? agenda()
              : year()}
      </div>
    </div>
  )
}
