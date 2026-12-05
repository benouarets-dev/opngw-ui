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
  return new Intl.DateTimeFormat(locale ?? "en-US", {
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
    const format = new Intl.DateTimeFormat(locale ?? "en-US", {
      month,
      timeZone: "UTC",
    })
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
  locale = "en-US",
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
  id,
  label,
  placeholder,
  min,
  max,
  disabledDays,
  weekStartsOn,
  locale = "en-US",
  today: todayProp,
  required,
  disabled,
  "aria-invalid": invalidProp,
  "aria-describedby": describedBy,
  "aria-labelledby": labelledBy,
  "aria-label": ariaLabel,
  labels: custom,
  className,
}: {
  /** The picked day as `YYYY-MM-DD`; `null` for none. */
  value?: string | null
  /** The value of an uncontrolled field. */
  defaultValue?: string | null
  /** Called with the new value on every change. */
  onValueChange?: (value: string | null) => void
  /** Posts the ISO date under this name. */
  name?: string
  /** The text field's id, so `<Label htmlFor>` names it. */
  id?: string
  /** Accessible name of the field; prefer a `<Label htmlFor>` or `aria-labelledby`. */
  label?: string
  /** Defaults to an example date in `locale`'s format. */
  placeholder?: string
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
  /** Marks the field required; an empty value stops a form submit (native validation). */
  required?: boolean
  /** Dims the control and blocks changes. */
  disabled?: boolean
  /** Shows the destructive border and ring (an unreadable typed date always does). */
  "aria-invalid"?: boolean
  /** Ids of the description and error under the field. */
  "aria-describedby"?: string
  /** Ids of the elements that name the field (set by `FormField`). */
  "aria-labelledby"?: string
  /** The accessible name when no label is tied to the field. */
  "aria-label"?: string
  /** Texts; see `DATE_PICKER_LABELS`. */
  labels?: Partial<DatePickerLabels>
  /** Classes of the outer element. */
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

  const format = new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  })
  const show = (iso: string | null) => {
    const date = parseIsoDate(iso)
    return date ? format.format(date) : ""
  }
  const example = new Intl.DateTimeFormat(locale ?? "en-US", {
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
            id={id}
            value={draft ?? show(current)}
            placeholder={placeholder ?? example}
            aria-label={ariaLabel ?? (labelledBy ? undefined : label)}
            aria-labelledby={labelledBy}
            aria-invalid={!!error || invalidProp || undefined}
            aria-describedby={
              [describedBy, error && errorId].filter(Boolean).join(" ") ||
              undefined
            }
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
      {name && (
        <input
          type="hidden"
          name={name}
          value={current ?? ""}
          disabled={disabled}
        />
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
