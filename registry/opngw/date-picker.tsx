"use client"

import { CalendarIcon } from "lucide-react"
import * as React from "react"

import {
  Calendar,
  parseIsoDate,
  toIsoDate,
  useToday,
  type CalendarLabels,
} from "@/components/opngw/calendar"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** The order of day, month and year in `locale`'s numeric dates, e.g. `["month", "day", "year"]`. */
function dateOrder(locale: string): ("day" | "month" | "year")[] {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  })
    .formatToParts(new Date(Date.UTC(2026, 10, 22)))
    .map((part) => part.type)
    .filter(
      (type): type is "day" | "month" | "year" =>
        type === "day" || type === "month" || type === "year"
    )
}

/** The month names of `locale`, long and short, lower case. */
function monthNames(locale: string): string[][] {
  return (["long", "short"] as const).map((month) => {
    const format = new Intl.DateTimeFormat(locale, { month, timeZone: "UTC" })
    return Array.from({ length: 12 }, (_, i) =>
      format
        .format(new Date(Date.UTC(2026, i, 1)))
        .toLowerCase()
        .replace(/\.$/, "")
    )
  })
}

function makeDate(year: number, month: number, day: number) {
  if (year < 100) year += 2000
  const iso = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  return parseIsoDate(iso) ? iso : undefined
}

/**
 * Reads a typed date: ISO (`2026-12-05`), the `locale`'s numeric order (`12/5/2026`,
 * `5.12.2026`; a missing year is the year of `today`) or a month name (`Dec 5 2026`,
 * `5 Dezember`). Returns the ISO date, or `undefined` if the text is not a real day.
 */
export function parseDateInput(
  text: string,
  locale = "en",
  today: string = toIsoDate(new Date())
): string | undefined {
  const value = text.trim().toLowerCase()
  if (!value) return undefined
  if (parseIsoDate(value)) return value
  const year = Number(today.slice(0, 4))
  const words = value.match(/\p{L}+/gu) ?? []
  const numbers = (value.match(/\d+/g) ?? []).map(Number)
  if (words.length > 0) {
    const [long, short] = monthNames(locale)
    const word = words.find((w) => w.length >= 3)
    if (!word) return undefined
    let month = long.findIndex((name) => name.startsWith(word))
    if (month < 0) month = short.findIndex((name) => word.startsWith(name))
    if (month < 0 || numbers.length === 0 || numbers.length > 2)
      return undefined
    const dayIndex = numbers.findIndex((n) => n <= 31)
    if (dayIndex < 0) return undefined
    const day = numbers[dayIndex]
    const rest = numbers.filter((_, i) => i !== dayIndex)
    return makeDate(rest[0] ?? year, month + 1, day)
  }
  if (numbers.length < 2 || numbers.length > 3) return undefined
  const order = dateOrder(locale)
  const parts: Record<string, number> = { year }
  const fields =
    numbers.length === 2 ? order.filter((f) => f !== "year") : order
  fields.forEach((field, i) => (parts[field] = numbers[i]))
  return makeDate(parts.year, parts.month, parts.day)
}

/** The texts of the date picker; `{example}` is filled in with a formatted date. */
export interface DatePickerLabels extends CalendarLabels {
  openCalendar: string
  invalid: string
  outOfRange: string
}

export const DATE_PICKER_LABELS: DatePickerLabels = {
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  openCalendar: "Choose a date",
  invalid: "Not a date. Try e.g. {example}.",
  outOfRange: "This date cannot be picked.",
}

/**
 * A date field with a calendar popover. The day can be typed — ISO, the `locale`'s numeric
 * order or with a month name (see `parseDateInput`) — and is read on Enter or blur; the button
 * (or Alt+↓) opens the calendar. The value is an ISO date (`YYYY-MM-DD`), shown with the
 * `locale`'s medium date style and posted under `name` inside a form.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  name,
  label,
  placeholder,
  min,
  max,
  disabledDays,
  weekStartsOn,
  locale = "en",
  today: todayProp,
  required,
  disabled,
  labels: custom,
  className,
}: {
  /** The picked day as `YYYY-MM-DD`; `null` for none. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Posts the ISO date under this name. */
  name?: string
  /** Accessible name of the field. */
  label: string
  /** Defaults to an example date in `locale`'s format. */
  placeholder?: string
  min?: string
  max?: string
  /** Days that cannot be picked: a list or a test. */
  disabledDays?: string[] | ((date: string) => boolean)
  weekStartsOn?: number
  locale?: string
  today?: string
  required?: boolean
  disabled?: boolean
  labels?: Partial<DatePickerLabels>
  className?: string
}) {
  const labels = { ...DATE_PICKER_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const current = value !== undefined ? value : inner
  const [draft, setDraft] = React.useState<string>()
  const [error, setError] = React.useState<string>()
  const [open, setOpen] = React.useState(false)
  const today = useToday(todayProp)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const errorId = React.useId()

  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const show = (iso: string | null) => {
    const date = parseIsoDate(iso)
    return date ? format.format(date) : ""
  }
  const example = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 11, 24)))

  const ruledOut = (iso: string) =>
    (min !== undefined && iso < min) ||
    (max !== undefined && iso > max) ||
    (Array.isArray(disabledDays)
      ? disabledDays.includes(iso)
      : !!disabledDays?.(iso))

  function set(next: string | null) {
    setDraft(undefined)
    setError(undefined)
    if (next === current) return
    if (value === undefined) setInner(next)
    onValueChange?.(next)
  }

  function commit(text: string) {
    if (!text.trim()) return set(null)
    const parsed = parseDateInput(text, locale, today)
    if (!parsed) return setError(labels.invalid.replace("{example}", example))
    if (ruledOut(parsed)) return setError(labels.outOfRange)
    set(parsed)
  }

  return (
    <div
      data-slot="date-picker"
      className={cn("flex w-full max-w-xs flex-col gap-1", className)}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <InputGroup>
          <InputGroupInput
            ref={inputRef}
            value={draft ?? show(current)}
            placeholder={placeholder ?? example}
            aria-label={label}
            aria-invalid={!!error || undefined}
            aria-describedby={error ? errorId : undefined}
            required={required}
            disabled={disabled}
            autoComplete="off"
            onChange={(event) => {
              setDraft(event.target.value)
              setError(undefined)
            }}
            onBlur={(event) => {
              if (draft !== undefined) commit(event.target.value)
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && draft !== undefined) {
                event.preventDefault()
                commit(event.currentTarget.value)
              } else if (event.key === "ArrowDown" && event.altKey) {
                event.preventDefault()
                setOpen(true)
              }
            }}
          />
          <InputGroupAddon align="inline-end">
            <PopoverTrigger
              disabled={disabled}
              render={
                <InputGroupButton
                  size="icon-xs"
                  aria-label={labels.openCalendar}
                  title={labels.openCalendar}
                />
              }
            >
              <CalendarIcon aria-hidden />
            </PopoverTrigger>
          </InputGroupAddon>
        </InputGroup>
        <PopoverContent align="end" className="w-auto p-2">
          <Calendar
            value={current}
            onValueChange={(next) => {
              set(next)
              setOpen(false)
              inputRef.current?.focus()
            }}
            min={min}
            max={max}
            disabled={disabledDays}
            weekStartsOn={weekStartsOn}
            locale={locale}
            today={today}
            autoFocus
            labels={labels}
          />
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={current ?? ""} />}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
