"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** A span of days as ISO dates (`YYYY-MM-DD`); `to` is missing while the range is being picked. */
export interface DateRange {
  from?: string
  to?: string
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** The ISO date (`YYYY-MM-DD`) of a `Date`, read in UTC. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** A `YYYY-MM-DD` string as a `Date` at midnight UTC, or `undefined` if it is not a real day. */
export function parseIsoDate(
  value: string | undefined | null
): Date | undefined {
  const match = value ? ISO_DATE.exec(value) : null
  if (!match) return undefined
  const [year, month, day] = match.slice(1).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date
    : undefined
}

/** Today's date in the browser's time zone, as `YYYY-MM-DD`. */
export function localToday(): string {
  const now = new Date()
  return toIsoDate(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  )
}

/** `days` after (or before, if negative) an ISO date. */
export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso) ?? new Date(0)
  date.setUTCDate(date.getUTCDate() + days)
  return toIsoDate(date)
}

/** `months` after an ISO date; the day is clamped to the target month's length. */
export function addMonths(iso: string, months: number): string {
  const date = parseIsoDate(iso) ?? new Date(0)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)
  ).getUTCDate()
  date.setUTCDate(Math.min(day, last))
  return toIsoDate(date)
}

/** The first day of the month of an ISO date. */
export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

/** The last day of the month of an ISO date. */
export function endOfMonth(iso: string): string {
  return addDays(addMonths(startOfMonth(iso), 1), -1)
}

/** The day of the week of an ISO date, 0 = Sunday. */
export function weekday(iso: string): number {
  return (parseIsoDate(iso) ?? new Date(0)).getUTCDay()
}

/** The first day of the week that holds `iso`, for weeks starting on `weekStartsOn` (0 = Sunday). */
export function startOfWeek(iso: string, weekStartsOn: number): string {
  return addDays(iso, -((weekday(iso) - weekStartsOn + 7) % 7))
}

/** Whole days from `a` to `b`. */
export function daysBetween(a: string, b: string): number {
  const from = parseIsoDate(a)
  const to = parseIsoDate(b)
  if (!from || !to) return 0
  return Math.round((to.getTime() - from.getTime()) / 86_400_000)
}

/** Regions whose weeks start on Sunday, for runtimes without `Intl.Locale#getWeekInfo`. */
const SUNDAY_REGIONS = new Set([
  "US",
  "CA",
  "MX",
  "BR",
  "JP",
  "KR",
  "TW",
  "HK",
  "PH",
  "IL",
  "IN",
  "ZA",
  "SA",
])

/** The first day of the week (0 = Sunday … 6 = Saturday) in `locale`. */
export function localeWeekStart(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number }
      weekInfo?: { firstDay: number }
    }
    const week = info.getWeekInfo?.() ?? info.weekInfo
    if (week) return week.firstDay % 7
    const region = info.maximize().region
    return region && SUNDAY_REGIONS.has(region) ? 0 : 1
  } catch {
    return 1
  }
}

const noSubscribe = () => () => {}

/**
 * Today in the browser's time zone; `undefined` while rendering on the server, so the markup
 * does not depend on the server's clock.
 */
export function useToday(today?: string): string | undefined {
  const local = React.useSyncExternalStore(
    noSubscribe,
    localToday,
    () => undefined
  )
  return today ?? local
}

/** A value that is controlled when `value` is defined, and kept inside otherwise. */
function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
): [T, (next: T) => void] {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  return [
    controlled ? value : inner,
    (next) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
  ]
}

/** The texts of the calendar. */
export interface CalendarLabels {
  calendar: string
  previousMonth: string
  nextMonth: string
}

export const CALENDAR_LABELS: CalendarLabels = {
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
}

/**
 * A month grid for picking dates: one day (`mode="single"`), a range (`"range"`) or several
 * (`"multiple"`, up to `max`). Dates are ISO strings (`YYYY-MM-DD`) and all date math is done
 * in UTC, so no time zone can shift a day. `min`, `max` and `disabled` rule days out; weeks
 * start on the `locale`'s first day unless `weekStartsOn` says otherwise, and month and day
 * names come from `Intl`. The grid works like the WAI-ARIA date grid: arrows move by day and
 * week, Page Up and Down by month (with Shift by year), Home and End to the week's ends,
 * Enter or Space selects. With `name`, the selection is posted in a form (a range as two values,
 * from and to).
 */
export function Calendar({
  mode = "single",
  value,
  defaultValue = null,
  onValueChange,
  range,
  defaultRange = {},
  onRangeChange,
  values,
  defaultValues = [],
  onValuesChange,
  maxSelected,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  numberOfMonths = 1,
  min,
  max,
  disabled,
  weekStartsOn,
  locale = "en-US",
  today: todayProp,
  name,
  autoFocus = false,
  labels: custom,
  className,
}: {
  /** One day, a range or several days. */
  mode?: "single" | "range" | "multiple"
  /** The selected day in `single` mode; `null` for none. */
  value?: string | null
  /** The value of an uncontrolled field. */
  defaultValue?: string | null
  /** Called with the new value on every change. */
  onValueChange?: (value: string | null) => void
  /** The selected span in `range` mode. */
  range?: DateRange
  /** The range of an uncontrolled range calendar. */
  defaultRange?: DateRange
  /** Called with the range (`mode="range"`). */
  onRangeChange?: (range: DateRange) => void
  /** The selected days in `multiple` mode. */
  values?: string[]
  /** The picked days of an uncontrolled multiple calendar. */
  defaultValues?: string[]
  /** Called with the picked days (`mode="multiple"`). */
  onValuesChange?: (values: string[]) => void
  /** At most this many days in `multiple` mode. */
  maxSelected?: number
  /** Any day of the (first) month shown; controlled. */
  month?: string
  /** The first month shown by an uncontrolled calendar (ISO date). */
  defaultMonth?: string
  /** Called with the first day of the month shown after paging. */
  onMonthChange?: (month: string) => void
  /** Months side by side, e.g. 2 for a range picker. */
  numberOfMonths?: number
  /** The earliest day that can be picked. */
  min?: string
  /** The latest day that can be picked. */
  max?: string
  /** Days that cannot be picked: a list or a test. */
  disabled?: string[] | ((date: string) => boolean)
  /** 0 = Sunday … 6 = Saturday; defaults to the first day of the week in `locale`. */
  weekStartsOn?: number
  /** BCP 47 locale for month and day names and the default first day of the week. */
  locale?: string
  /** Marks this day as today; defaults to the browser's date (after hydration). */
  today?: string
  /** Posts the selection in a form under this name. */
  name?: string
  /** Moves the focus into the grid when it mounts. */
  autoFocus?: boolean
  /** Texts; see `CALENDAR_LABELS`. */
  labels?: Partial<CalendarLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...CALENDAR_LABELS, ...custom }
  const today = useToday(todayProp)
  const firstDay = weekStartsOn ?? localeWeekStart(locale)
  const [single, setSingle] = useControlled(value, defaultValue, onValueChange)
  const [span, setSpan] = useControlled(range, defaultRange, onRangeChange)
  const [many, setMany] = useControlled(values, defaultValues, onValuesChange)
  const anchor =
    (mode === "range" ? span.from : mode === "multiple" ? many[0] : single) ??
    today ??
    min ??
    localToday()
  const [month, setMonthState] = useControlled(
    monthProp && startOfMonth(monthProp),
    startOfMonth(defaultMonth ?? anchor),
    onMonthChange
  )
  const [focused, setFocused] = React.useState<string>()
  const [hovered, setHovered] = React.useState<string>()
  const gridRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  const months = Array.from({ length: Math.max(1, numberOfMonths) }, (_, i) =>
    addMonths(month, i)
  )
  const lastVisible = endOfMonth(months[months.length - 1])
  const visible = (iso: string) => iso >= month && iso <= lastVisible

  const isDisabled = (iso: string) =>
    (min !== undefined && iso < min) ||
    (max !== undefined && iso > max) ||
    (Array.isArray(disabled) ? disabled.includes(iso) : !!disabled?.(iso))

  const isSelected = (iso: string) =>
    mode === "single"
      ? single === iso
      : mode === "multiple"
        ? many.includes(iso)
        : iso === span.from || iso === span.to

  // The span drawn in range mode, with the hovered day as a preview of the end.
  const previewEnd = span.from && !span.to ? hovered : undefined
  const [bandFrom, bandTo] =
    span.from && (span.to ?? previewEnd)
      ? [span.from, (span.to ?? previewEnd) as string].sort()
      : [span.from, span.from]

  // The day that takes the Tab stop: the focused one, else a selected one, today or the 1st.
  const selectedVisible =
    mode === "single"
      ? single
      : mode === "multiple"
        ? many.find(visible)
        : span.from
  const tabStop = [focused, selectedVisible, today, month].find(
    (d): d is string => !!d && visible(d)
  ) as string

  function setMonth(next: string) {
    setMonthState(startOfMonth(next))
  }

  function select(iso: string) {
    if (isDisabled(iso)) return
    if (mode === "single") setSingle(iso)
    else if (mode === "multiple") {
      if (many.includes(iso)) setMany(many.filter((d) => d !== iso))
      else if (maxSelected === undefined || many.length < maxSelected)
        setMany([...many, iso].sort())
    } else if (!span.from || span.to) setSpan({ from: iso })
    else {
      const [from, to] = [span.from, iso].sort()
      setSpan({ from, to })
    }
  }

  function moveFocus(next: string) {
    const target =
      min !== undefined && next < min
        ? min
        : max !== undefined && next > max
          ? max
          : next
    flushSync(() => {
      if (!visible(target)) {
        setMonth(
          target < month
            ? target
            : addMonths(startOfMonth(target), -(months.length - 1))
        )
      }
      setFocused(target)
      setHovered(target)
    })
    gridRef.current
      ?.querySelector<HTMLButtonElement>(
        `button[data-date="${target}"]:not([data-outside])`
      )
      ?.focus()
  }

  function keyDown(event: React.KeyboardEvent) {
    const date = (event.target as HTMLElement).dataset.date
    if (!date) return
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -1),
      ArrowRight: () => addDays(date, 1),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => startOfWeek(date, firstDay),
      End: () => addDays(startOfWeek(date, firstDay), 6),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveFocus(move())
  }

  const focusFirst = React.useCallback(
    (element: HTMLDivElement | null) => {
      gridRef.current = element
      if (autoFocus && element) {
        element
          .querySelector<HTMLButtonElement>('button[data-date][tabindex="0"]')
          ?.focus()
      }
    },
    [autoFocus]
  )

  const caption = new Intl.DateTimeFormat(locale ?? "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
  const dayName = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "long",
    timeZone: "UTC",
  })
  const dayShort = new Intl.DateTimeFormat(locale ?? "en-US", {
    weekday: "narrow",
    timeZone: "UTC",
  })
  const fullDate = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "full",
    timeZone: "UTC",
  })
  const dayNumber = new Intl.DateTimeFormat(locale ?? "en-US", {
    day: "numeric",
    timeZone: "UTC",
  })
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    parseIsoDate(addDays(startOfWeek("2026-01-07", firstDay), i))
  ) as Date[]

  const prevDisabled = min !== undefined && addDays(month, -1) < min
  const nextDisabled = max !== undefined && addDays(lastVisible, 1) > max
  const hidden: string[] = name
    ? mode === "single"
      ? single
        ? [single]
        : []
      : mode === "multiple"
        ? many
        : [span.from, span.to].filter((d): d is string => !!d)
    : []

  return (
    <div
      ref={focusFirst}
      data-slot="calendar"
      role="group"
      aria-label={labels.calendar}
      className={cn("relative flex w-fit flex-wrap gap-4 p-1", className)}
      onMouseLeave={() => setHovered(undefined)}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={labels.previousMonth}
        disabled={prevDisabled}
        onClick={() => setMonth(addMonths(month, -1))}
        className="absolute top-1 left-1 z-10"
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={labels.nextMonth}
        disabled={nextDisabled}
        onClick={() => setMonth(addMonths(month, 1))}
        className="absolute top-1 right-1 z-10"
      >
        <ChevronRightIcon aria-hidden />
      </Button>
      {months.map((first, index) => {
        const start = startOfWeek(first, firstDay)
        const captionId = `${id}-${index}`
        const outsideActive = months.length === 1
        return (
          <div key={first} className="flex flex-col gap-2">
            <div
              id={captionId}
              aria-live="polite"
              className="flex h-7 items-center justify-center text-sm font-medium"
            >
              {caption.format(parseIsoDate(first))}
            </div>
            <table
              role="grid"
              aria-labelledby={captionId}
              className="border-collapse"
              onKeyDown={keyDown}
            >
              <thead>
                <tr className="flex">
                  {weekdays.map((day) => (
                    <th
                      key={day.getUTCDay()}
                      scope="col"
                      abbr={dayName.format(day)}
                      className="flex size-8 items-center justify-center text-[0.8rem] font-normal text-muted-foreground"
                    >
                      {dayShort.format(day)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 6 }, (_, week) => (
                  <tr key={week} className="mt-1 flex w-full">
                    {Array.from({ length: 7 }, (_, d) => {
                      const iso = addDays(start, week * 7 + d)
                      const outside = iso.slice(0, 7) !== first.slice(0, 7)
                      if (outside && !outsideActive) {
                        return <td key={iso} className="size-8" />
                      }
                      const off = isDisabled(iso)
                      const outOfRange =
                        (min !== undefined && iso < min) ||
                        (max !== undefined && iso > max)
                      const selected = isSelected(iso)
                      const inBand =
                        mode === "range" &&
                        !!bandFrom &&
                        !!bandTo &&
                        iso >= bandFrom &&
                        iso <= bandTo &&
                        bandFrom !== bandTo
                      const bandStart = inBand && iso === bandFrom
                      const bandEnd = inBand && iso === bandTo
                      return (
                        <td
                          key={iso}
                          role="gridcell"
                          aria-selected={selected || (inBand && !!span.to)}
                          className={cn(
                            "relative size-8 p-0 text-center text-sm",
                            inBand && "bg-primary/10 dark:bg-primary/15",
                            (bandStart || (inBand && d === 0)) &&
                              "rounded-l-md",
                            (bandEnd || (inBand && d === 6)) && "rounded-r-md"
                          )}
                        >
                          <button
                            type="button"
                            data-date={iso}
                            data-outside={outside || undefined}
                            tabIndex={iso === tabStop && !outside ? 0 : -1}
                            aria-label={fullDate.format(parseIsoDate(iso))}
                            aria-disabled={off || undefined}
                            aria-current={iso === today ? "date" : undefined}
                            onClick={() => {
                              setFocused(iso)
                              select(iso)
                              if (outside) setMonth(iso)
                            }}
                            onMouseEnter={() => setHovered(iso)}
                            onFocus={() => setHovered(iso)}
                            className={cn(
                              "inline-flex size-8 items-center justify-center rounded-md font-normal tabular-nums outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring",
                              iso === today &&
                                !selected &&
                                "bg-muted font-medium text-foreground",
                              outside && "text-muted-foreground/60",
                              inBand && "hover:bg-primary/15",
                              selected &&
                                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                              off &&
                                "cursor-not-allowed text-muted-foreground/50 hover:bg-transparent hover:text-muted-foreground/50",
                              off &&
                                !outOfRange &&
                                "line-through decoration-muted-foreground/40"
                            )}
                          >
                            {dayNumber.format(parseIsoDate(iso))}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      })}
      {hidden.map((date, i) => (
        <input key={`${i}-${date}`} type="hidden" name={name} value={date} />
      ))}
    </div>
  )
}
