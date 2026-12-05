"use client"

import { CalendarRangeIcon, XIcon } from "lucide-react"
import * as React from "react"

import {
  addDays,
  addMonths,
  Calendar,
  endOfMonth,
  localeWeekStart,
  parseIsoDate,
  startOfMonth,
  startOfWeek,
  useToday,
  type CalendarLabels,
  type DateRange,
} from "@/components/opngw/calendar"
import { parseDateInput } from "@/components/opngw/date-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A named range relative to today, e.g. "Last 7 days". */
export interface DateRangePreset {
  label: string
  /** The range for `today` (ISO date) and the first day of the week (0 = Sunday). */
  range: (today: string, weekStartsOn: number) => Required<DateRange>
}

export const DATE_RANGE_PRESETS: DateRangePreset[] = [
  { label: "Today", range: (t) => ({ from: t, to: t }) },
  {
    label: "Yesterday",
    range: (t) => ({ from: addDays(t, -1), to: addDays(t, -1) }),
  },
  { label: "Last 7 days", range: (t) => ({ from: addDays(t, -6), to: t }) },
  { label: "Last 30 days", range: (t) => ({ from: addDays(t, -29), to: t }) },
  {
    label: "This week",
    range: (t, w) => ({
      from: startOfWeek(t, w),
      to: addDays(startOfWeek(t, w), 6),
    }),
  },
  {
    label: "This month",
    range: (t) => ({ from: startOfMonth(t), to: endOfMonth(t) }),
  },
  {
    label: "Last month",
    range: (t) => ({
      from: addMonths(startOfMonth(t), -1),
      to: addDays(startOfMonth(t), -1),
    }),
  },
  {
    label: "This year",
    range: (t) => ({
      from: `${t.slice(0, 4)}-01-01`,
      to: `${t.slice(0, 4)}-12-31`,
    }),
  },
]

/** The texts of the date range picker; `{example}` is filled in with a formatted date. */
export interface DateRangePickerLabels extends CalendarLabels {
  placeholder: string
  from: string
  to: string
  presets: string
  clear: string
  invalid: string
}

export const DATE_RANGE_PICKER_LABELS: DateRangePickerLabels = {
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  placeholder: "Pick a date range",
  from: "Start date",
  to: "End date",
  presets: "Presets",
  clear: "Clear",
  invalid: "Not a date. Try e.g. {example}.",
}

/**
 * A button that shows a date range and opens a popover with presets ("Last 7 days", "This
 * month" …, relative to `today`), typed start and end fields and a calendar of
 * `numberOfMonths` months. The popover closes once both ends are picked. Dates are ISO
 * (`YYYY-MM-DD`); inside a form the range is posted under `name` as two values, start and end.
 */
export function DateRangePicker({
  range,
  defaultRange = {},
  onRangeChange,
  name,
  id,
  label,
  presets = DATE_RANGE_PRESETS,
  numberOfMonths = 2,
  min,
  max,
  disabledDays,
  weekStartsOn,
  locale = "en-US",
  today: todayProp,
  disabled,
  required,
  "aria-invalid": invalid,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  labels: custom,
  className,
}: {
  /** The range `{ from, to }` of ISO dates. Leave undefined for an uncontrolled picker. */
  range?: DateRange
  /** The range of an uncontrolled picker. */
  defaultRange?: DateRange
  /** Called with the range on every change. */
  onRangeChange?: (range: DateRange) => void
  /** Posts the start and the end date under this name. */
  name?: string
  /** Accessible name of the button; defaults to `labels.placeholder`. */
  label?: string
  /** `[]` hides the preset list. */
  presets?: DateRangePreset[]
  /** Months shown side by side. */
  numberOfMonths?: number
  /** The earliest day that can be picked (ISO date). */
  min?: string
  /** The latest day that can be picked (ISO date). */
  max?: string
  /** Days that cannot be picked: a list or a test. */
  disabledDays?: string[] | ((date: string) => boolean)
  /** The first day of the week (0 = Sunday); from `locale` by default. */
  weekStartsOn?: number
  /** The locale of formatting and parsing (BCP 47, e.g. `de-DE`). */
  locale?: string
  /** Today as an ISO date (the browser's date after hydration by default). */
  today?: string
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** The trigger's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Stops a form submit while no start date is picked (native validation). */
  required?: boolean
  /** Shows the destructive border and ring on the trigger. */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`); the range is read after it. */
  "aria-labelledby"?: string
  /** Texts; see `DATE_RANGE_PICKER_LABELS`. */
  labels?: Partial<DateRangePickerLabels>
  /** Classes of the outer element. */
  className?: string
}) {
  const labels = { ...DATE_RANGE_PICKER_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultRange)
  const current = range ?? inner
  const [open, setOpen] = React.useState(false)
  const today = useToday(todayProp)
  const firstDay = weekStartsOn ?? localeWeekStart(locale)
  const [month, setMonth] = React.useState<string>()
  const [drafts, setDrafts] = React.useState<{ from?: string; to?: string }>({})
  const [error, setError] = React.useState<string>()
  const errorId = React.useId()
  const textId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const format = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const short = (iso?: string) => {
    const date = parseIsoDate(iso)
    return date ? format.format(date) : ""
  }
  const from = parseIsoDate(current.from)
  const to = parseIsoDate(current.to)
  // Node and browsers differ in the spaces around the dash; plain spaces keep hydration stable.
  const text =
    from && to
      ? format.formatRange(from, to).replace(/[\u2009\u202f]/g, " ")
      : from
        ? `${format.format(from)} –`
        : labels.placeholder
  const example = new Intl.DateTimeFormat(locale ?? "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 11, 24)))

  /** The first month to show so that the range's end is visible. */
  function monthFor(next: DateRange) {
    if (!next.from) return undefined
    const end = next.to ?? next.from
    const span =
      (Number(end.slice(0, 4)) - Number(next.from.slice(0, 4))) * 12 +
      Number(end.slice(5, 7)) -
      Number(next.from.slice(5, 7))
    return span < numberOfMonths
      ? startOfMonth(next.from)
      : addMonths(startOfMonth(end), -(numberOfMonths - 1))
  }

  function set(next: DateRange, close = false) {
    setDrafts({})
    setError(undefined)
    if (range === undefined) setInner(next)
    onRangeChange?.(next)
    if (close) setOpen(false)
  }

  function commit(field: "from" | "to", text: string) {
    if (!text.trim()) {
      const next = { ...current, [field]: undefined }
      set(field === "from" ? {} : next)
      return
    }
    const parsed = parseDateInput(text, locale, today)
    if (!parsed) {
      setError(labels.invalid.replace("{example}", example))
      return
    }
    let next: DateRange = { ...current, [field]: parsed }
    if (next.from && next.to && next.from > next.to) {
      next = { from: next.to, to: next.from }
    }
    set(next)
    setMonth(monthFor(next))
  }

  const field = (key: "from" | "to") => (
    <label className="flex flex-1 flex-col gap-1 text-xs text-muted-foreground">
      {labels[key]}
      <Input
        value={drafts[key] ?? short(current[key])}
        placeholder={example}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
        className="h-8 text-sm text-foreground"
        onChange={(event) => {
          setDrafts({ ...drafts, [key]: event.target.value })
          setError(undefined)
        }}
        onBlur={(event) => {
          if (drafts[key] !== undefined) commit(key, event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && drafts[key] !== undefined) {
            event.preventDefault()
            commit(key, event.currentTarget.value)
          }
        }}
      />
    </label>
  )

  return (
    <div
      data-slot="date-range-picker"
      className={cn("relative inline-flex", className)}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) {
            setMonth(monthFor(current))
            setDrafts({})
            setError(undefined)
          }
        }}
      >
        <PopoverTrigger
          ref={triggerRef}
          id={id}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          aria-labelledby={labelledBy ? `${labelledBy} ${textId}` : undefined}
          render={
            <Button
              variant="outline"
              aria-label={
                label && !labelledBy ? `${label}: ${text}` : undefined
              }
              className={cn(
                "justify-start font-normal tabular-nums",
                !from && "text-muted-foreground"
              )}
            />
          }
        >
          <CalendarRangeIcon aria-hidden />
          <span id={textId} className="truncate">
            {text}
          </span>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto max-w-[calc(100vw-2rem)] flex-row gap-0 p-0"
        >
          {presets.length > 0 && (
            <div
              role="group"
              aria-label={labels.presets}
              className="hidden w-36 shrink-0 flex-col gap-0.5 border-r p-2 sm:flex"
            >
              {presets.map((preset) => {
                const raw = today ? preset.range(today, firstDay) : undefined
                // Clamped to `min` and `max`; a preset entirely outside them is disabled.
                const value =
                  raw &&
                  !(min !== undefined && raw.to < min) &&
                  !(max !== undefined && raw.from > max)
                    ? {
                        from:
                          min !== undefined && raw.from < min ? min : raw.from,
                        to: max !== undefined && raw.to > max ? max : raw.to,
                      }
                    : undefined
                const active =
                  !!value &&
                  value.from === current.from &&
                  value.to === current.to
                return (
                  <Button
                    key={preset.label}
                    variant="ghost"
                    size="sm"
                    aria-pressed={active}
                    disabled={!value}
                    className={cn(
                      "justify-start font-normal",
                      active && "bg-accent text-accent-foreground"
                    )}
                    onClick={() => value && set(value, true)}
                  >
                    {preset.label}
                  </Button>
                )
              })}
            </div>
          )}
          <div className="flex min-w-0 flex-col gap-2 p-2">
            <div className="flex items-end gap-2 px-1 pt-1">
              {field("from")}
              {field("to")}
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={labels.clear}
                title={labels.clear}
                disabled={!current.from}
                onClick={() => set({})}
              >
                <XIcon aria-hidden />
              </Button>
            </div>
            {error && (
              <p
                id={errorId}
                role="alert"
                className="px-1 text-xs text-destructive"
              >
                {error}
              </p>
            )}
            <Calendar
              mode="range"
              range={current}
              onRangeChange={(next) => set(next, !!next.from && !!next.to)}
              month={month ?? monthFor(current)}
              onMonthChange={setMonth}
              numberOfMonths={numberOfMonths}
              min={min}
              max={max}
              disabled={disabledDays}
              weekStartsOn={firstDay}
              locale={locale}
              today={today}
              labels={labels}
              autoFocus
            />
          </div>
        </PopoverContent>
      </Popover>
      {name && (
        <>
          <input type="hidden" name={name} value={current.from ?? ""} />
          <input type="hidden" name={name} value={current.to ?? ""} />
        </>
      )}
      {required && !disabled && !current.from && (
        // Invalid while no range is picked; its focus goes to the trigger.
        <input
          aria-hidden
          tabIndex={-1}
          required
          value=""
          onChange={() => {}}
          onFocus={() => triggerRef.current?.focus()}
          className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
        />
      )}
    </div>
  )
}
