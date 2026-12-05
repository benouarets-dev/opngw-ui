"use client"

import {
  CalendarClockIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ListIcon,
  CalendarDaysIcon,
} from "lucide-react"
import * as React from "react"

import {
  CMS_STATUS_LABELS,
  type CmsStatus,
} from "@/components/opngw/cms-shared"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A publish on the calendar. */
export interface CalendarPublish {
  id: string
  title: string
  /** The content type label (e.g. Blog post). */
  type: string
  status: CmsStatus
  /** ISO date-time (UTC) of the publish. */
  at: string
  /** The chart colour 1–5 of the type. */
  color?: 1 | 2 | 3 | 4 | 5
  locale?: string
}

/** The texts of the content calendar. */
export interface ContentCalendarLabels {
  calendar: string
  previous: string
  next: string
  today: string
  month: string
  agenda: string
  view: string
  more: string
  moveHint: string
  moved: string
  noItems: string
  filter: string
  statuses: Record<CmsStatus, string>
}

export const CONTENT_CALENDAR_LABELS: ContentCalendarLabels = {
  calendar: "Content calendar",
  previous: "Previous month",
  next: "Next month",
  today: "Today",
  month: "Month",
  agenda: "Agenda",
  view: "View",
  more: "+{n} more",
  moveHint:
    "Drag to another day, or use Alt with the arrow keys (a day or a week) to reschedule.",
  moved: "{title} rescheduled to {date}",
  noItems: "Nothing scheduled this month.",
  filter: "Content types",
  statuses: CMS_STATUS_LABELS,
}

const fmt = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""))

const dayKey = (d: Date) => d.toISOString().slice(0, 10)
const addDays = (iso: string, days: number) => {
  const d = new Date(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString()
}
/** Moves an ISO date-time to another day, keeping the time of day. */
const toDay = (iso: string, day: string) => `${day}${iso.slice(10)}`

/**
 * An editorial calendar of scheduled and past publishes (month and agenda views), coloured by
 * content type with a type filter. Drag an item to another day to reschedule it (the time of day
 * stays), or focus it and press Alt + arrow keys; `onReschedule` receives the new date-time.
 */
export function ContentCalendar({
  items,
  onReschedule,
  onOpen,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  today,
  locale = "en-US",
  weekStartsOn = 1,
  maxPerDay = 3,
  labels: custom,
  className,
}: {
  items: CalendarPublish[]
  onReschedule?: (id: string, at: string) => void
  onOpen?: (item: CalendarPublish) => void
  /** The shown month as YYYY-MM. */
  month?: string
  defaultMonth?: string
  onMonthChange?: (month: string) => void
  /** Today as YYYY-MM-DD (defaults to the clock). */
  today?: string
  locale?: string
  weekStartsOn?: number
  maxPerDay?: number
  labels?: Partial<ContentCalendarLabels>
  className?: string
}) {
  const labels = { ...CONTENT_CALENDAR_LABELS, ...custom }
  const now = today ?? new Date().toISOString().slice(0, 10)
  const [ownMonth, setOwnMonth] = React.useState(
    defaultMonth ?? now.slice(0, 7)
  )
  const month = monthProp ?? ownMonth
  const setMonth = (m: string) => {
    if (monthProp === undefined) setOwnMonth(m)
    onMonthChange?.(m)
  }
  const [view, setView] = React.useState<"month" | "agenda">("month")
  const types = [...new Set(items.map((i) => i.type))]
  const [hidden, setHidden] = React.useState<string[]>([])
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<string | null>(null)
  const [expanded, setExpanded] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState("")
  const id = React.useId()

  const [y, m] = month.split("-").map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const offset = (first.getUTCDay() - weekStartsOn + 7) % 7
  const start = new Date(first)
  start.setUTCDate(1 - offset)
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const weeks = Math.ceil((offset + daysInMonth) / 7)
  const days = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(start)
    d.setUTCDate(start.getUTCDate() + i)
    return d
  })
  const visible = items.filter((i) => !hidden.includes(i.type))
  const byDay = new Map<string, CalendarPublish[]>()
  for (const item of visible.slice().sort((a, b) => a.at.localeCompare(b.at))) {
    const key = item.at.slice(0, 10)
    byDay.set(key, [...(byDay.get(key) ?? []), item])
  }
  const shiftMonth = (delta: number) => {
    const d = new Date(Date.UTC(y, m - 1 + delta, 1))
    setMonth(d.toISOString().slice(0, 7))
  }
  const monthName = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(first)
  const weekdayNames = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      weekday: "short",
      timeZone: "UTC",
    }).format(days[i])
  )
  const time = (iso: string) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(new Date(iso))
  const longDate = (iso: string) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      dateStyle: "full",
      timeZone: "UTC",
    }).format(new Date(iso))

  const reschedule = (item: CalendarPublish, at: string, focus: boolean) => {
    if (at === item.at) return
    onReschedule?.(item.id, at)
    setMessage(fmt(labels.moved, { title: item.title, date: longDate(at) }))
    if (at.slice(0, 7) !== month) setMonth(at.slice(0, 7))
    if (focus)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(
            `[data-publish="${CSS.escape(`${id}:${item.id}`)}"]`
          )
          ?.focus()
      )
  }

  const chip = (item: CalendarPublish, compact = true) => (
    <button
      key={item.id}
      type="button"
      draggable={!!onReschedule}
      data-publish={`${id}:${item.id}`}
      aria-describedby={onReschedule ? `${id}-hint` : undefined}
      aria-label={`${item.title}, ${item.type}, ${labels.statuses[item.status]}, ${longDate(item.at)} ${time(item.at)}`}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move"
        e.dataTransfer.setData("text/plain", item.id)
        setDragging(item.id)
      }}
      onDragEnd={() => {
        setDragging(null)
        setOver(null)
      }}
      onClick={() => onOpen?.(item)}
      onKeyDown={(e) => {
        if (!onReschedule || !e.altKey) return
        const delta =
          e.key === "ArrowLeft"
            ? -1
            : e.key === "ArrowRight"
              ? 1
              : e.key === "ArrowUp"
                ? -7
                : e.key === "ArrowDown"
                  ? 7
                  : 0
        if (!delta) return
        e.preventDefault()
        reschedule(item, addDays(item.at, delta), true)
      }}
      className={cn(
        "flex w-full min-w-0 items-center gap-1.5 rounded bg-muted/60 px-1.5 py-0.5 text-left text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
        onReschedule && "cursor-grab active:cursor-grabbing",
        dragging === item.id && "opacity-50",
        item.status === "published" && "opacity-75",
        !compact && "py-1.5 text-sm"
      )}
    >
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-full"
        style={{ background: `var(--chart-${item.color ?? 1})` }}
      />
      {item.status === "scheduled" ? (
        <CalendarClockIcon aria-hidden className="size-3 shrink-0 text-info" />
      ) : null}
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {time(item.at)}
      </span>
      <span className="truncate">{item.title}</span>
      {!compact ? (
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
          {item.type} · {labels.statuses[item.status]}
        </span>
      ) : null}
    </button>
  )

  const monthItems = visible
    .filter((i) => i.at.startsWith(month))
    .sort((a, b) => a.at.localeCompare(b.at))

  return (
    <section
      aria-label={labels.calendar}
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2
          className="min-w-40 text-lg font-semibold capitalize"
          aria-live="polite"
        >
          {monthName}
        </h2>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={labels.previous}
          onClick={() => shiftMonth(-1)}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMonth(now.slice(0, 7))}
        >
          {labels.today}
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={labels.next}
          onClick={() => shiftMonth(1)}
        >
          <ChevronRightIcon />
        </Button>
        <span className="flex-1" />
        <div
          role="group"
          aria-label={labels.filter}
          className="flex flex-wrap gap-1"
        >
          {types.map((t) => {
            const color = items.find((i) => i.type === t)?.color ?? 1
            const on = !hidden.includes(t)
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setHidden((h) => (on ? [...h, t] : h.filter((x) => x !== t)))
                }
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted aria-[pressed=false]:opacity-50"
              >
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ background: `var(--chart-${color})` }}
                />
                {t}
              </button>
            )
          })}
        </div>
        <div
          role="radiogroup"
          aria-label={labels.view}
          className="inline-flex rounded-md border p-0.5"
        >
          {(
            [
              ["month", labels.month, CalendarDaysIcon],
              ["agenda", labels.agenda, ListIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={view === value}
              aria-label={label}
              title={label}
              onClick={() => setView(value)}
              className="rounded p-1.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-checked:bg-muted aria-checked:text-foreground"
            >
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      </div>
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        {labels.moveHint}
      </p>
      {view === "month" ? (
        <div className="overflow-x-auto">
          <div role="grid" aria-label={monthName} className="min-w-[44rem]">
            <div role="row" className="grid grid-cols-7 border-b">
              {weekdayNames.map((w) => (
                <div
                  key={w}
                  role="columnheader"
                  className="px-2 py-1 text-xs font-medium text-muted-foreground"
                >
                  {w}
                </div>
              ))}
            </div>
            {Array.from({ length: weeks }, (_, w) => (
              <div key={w} role="row" className="grid grid-cols-7">
                {days.slice(w * 7, w * 7 + 7).map((d) => {
                  const key = dayKey(d)
                  const list = byDay.get(key) ?? []
                  const inMonth = key.startsWith(month)
                  const isOpen = expanded === key
                  const shown = isOpen ? list : list.slice(0, maxPerDay)
                  return (
                    <div
                      key={key}
                      role="gridcell"
                      aria-label={longDate(`${key}T00:00:00Z`)}
                      onDragOver={(e) => {
                        if (!dragging) return
                        e.preventDefault()
                        if (over !== key) setOver(key)
                      }}
                      onDrop={(e) => {
                        const item = items.find((i) => i.id === dragging)
                        if (!item) return
                        e.preventDefault()
                        reschedule(item, toDay(item.at, key), false)
                        setDragging(null)
                        setOver(null)
                      }}
                      className={cn(
                        "flex min-h-28 min-w-0 flex-col gap-1 border-r border-b p-1 last:border-r-0",
                        !inMonth && "bg-muted/30 text-muted-foreground",
                        over === key &&
                          "bg-primary/10 ring-2 ring-primary/40 ring-inset"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center self-end rounded-full text-xs tabular-nums",
                          key === now &&
                            "bg-primary font-semibold text-primary-foreground"
                        )}
                      >
                        {d.getUTCDate()}
                      </span>
                      {shown.map((item) => chip(item))}
                      {list.length > maxPerDay ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpanded(isOpen ? null : key)}
                          className="self-start rounded px-1 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {isOpen
                            ? "–"
                            : fmt(labels.more, { n: list.length - maxPerDay })}
                        </button>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      ) : monthItems.length ? (
        <ol className="flex flex-col gap-3">
          {[...new Set(monthItems.map((i) => i.at.slice(0, 10)))].map((day) => (
            <li key={day} className="flex flex-col gap-1">
              <h3 className="text-sm font-medium">
                {longDate(`${day}T00:00:00Z`)}
              </h3>
              <div className="flex flex-col gap-1">
                {monthItems
                  .filter((i) => i.at.startsWith(day))
                  .map((i) => chip(i, false))}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="p-6 text-center text-sm text-muted-foreground">
          {labels.noItems}
        </p>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
    </section>
  )
}
