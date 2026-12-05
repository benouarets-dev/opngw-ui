"use client"

import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CopyIcon,
  GlobeIcon,
  PlusIcon,
  VideoIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { fill, mergeLabels } from "@/components/opngw/crm"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Model and time zones
 * ---------------------------------------------------------------------------------------------- */

/** A time range on a weekday, "09:00"–"12:30" in the owner's time zone. */
export interface TimeRange {
  start: string
  end: string
}

/** The owner's availability rules. */
export interface Availability {
  /** IANA time zone of the owner. */
  timeZone: string
  /** Ranges per weekday, 0 = Sunday. */
  weekly: Record<number, TimeRange[]>
  /** Meeting lengths the invitee can pick, in minutes. */
  durations: number[]
  /** Free minutes kept before and after each meeting. */
  buffer: number
  /** Hours of notice before the earliest bookable slot. */
  notice: number
  /** How many days ahead can be booked. */
  window: number
  /** Minutes between slot starts (defaults to 15). */
  step?: number
}

/** A busy interval from the owner's calendar (ISO date-times). */
export interface BusyInterval {
  start: string
  end: string
}

/** A question of the booking form. */
export interface BookingQuestion {
  key: string
  label: string
  type?: "text" | "textarea" | "email" | "tel"
  required?: boolean
}

/** What `onBook` receives. */
export interface Booking {
  start: string
  end: string
  duration: number
  timeZone: string
  values: Record<string, string>
}

/** The offset of a time zone at an instant, in minutes (UTC+1 → 60). */
function offsetAt(timeZone: string, instant: number) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant))
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  )
  return Math.round((asUtc - instant) / 60000)
}

/** The UTC instant of a wall-clock time in a time zone. */
export function zonedTime(date: string, time: string, timeZone: string) {
  const [h, m] = time.split(":").map(Number)
  const guess = Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
    h,
    m
  )
  const first = guess - offsetAt(timeZone, guess) * 60000
  return first - (offsetAt(timeZone, first) - offsetAt(timeZone, guess)) * 60000
}

const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  return h! * 60 + m!
}
const hhmm = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`

/** The free slot starts (ISO) of a date in the owner's time zone for a meeting length. */
export function availableSlots(
  availability: Availability,
  date: string,
  duration: number,
  busy: BusyInterval[],
  now: string
): string[] {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay()
  const ranges = availability.weekly[weekday] ?? []
  const step = availability.step ?? 15
  const earliest = Date.parse(now) + availability.notice * 3600_000
  const latest = Date.parse(now) + availability.window * 86_400_000
  const blocked = busy.map(
    (b) =>
      [
        Date.parse(b.start) - availability.buffer * 60000,
        Date.parse(b.end) + availability.buffer * 60000,
      ] as const
  )
  const out: string[] = []
  for (const r of ranges) {
    for (let t = minutes(r.start); t + duration <= minutes(r.end); t += step) {
      const start = zonedTime(date, hhmm(t), availability.timeZone)
      const end = start + duration * 60000
      if (start < earliest || start > latest) continue
      if (blocked.some(([a, b]) => start < b && end > a)) continue
      out.push(new Date(start).toISOString().replace(".000", ""))
    }
  }
  return out
}

export const COMMON_TIME_ZONES = [
  "Europe/Berlin",
  "Europe/London",
  "Europe/Lisbon",
  "Europe/Helsinki",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
]

/* ------------------------------------------------------------------------------------------------
 * Booking page
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the booking page. */
export interface MeetingBookingLabels {
  /** `{minutes}`. */
  minutes: string
  duration: string
  timeZone: string
  pickDate: string
  previousMonth: string
  nextMonth: string
  /** `{date}`: available / not available. */
  available: string
  unavailable: string
  noSlots: string
  /** `{time}`. */
  slot: string
  back: string
  details: string
  name: string
  email: string
  company: string
  notes: string
  confirm: string
  booking: string
  confirmed: string
  /** `{name}`. */
  confirmedHint: string
  addToCalendar: string
  bookAnother: string
  location: string
  required: string
}

export const MEETING_BOOKING_LABELS: MeetingBookingLabels = {
  minutes: "{minutes} min",
  duration: "Duration",
  timeZone: "Time zone",
  pickDate: "Select a date and time",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  available: "{date}, times available",
  unavailable: "{date}, no times",
  noSlots: "No free times on this day.",
  slot: "Book {time}",
  back: "Back",
  details: "Enter your details",
  name: "Name",
  email: "Email",
  company: "Company",
  notes: "What would you like to discuss?",
  confirm: "Schedule meeting",
  booking: "Scheduling…",
  confirmed: "You are scheduled",
  confirmedHint: "A calendar invitation is on its way to {email}.",
  addToCalendar: "Add to calendar (.ics)",
  bookAnother: "Book another time",
  location: "Video call",
  required: "required",
}

const DEFAULT_QUESTIONS: BookingQuestion[] = [
  { key: "name", label: "", required: true },
  { key: "email", label: "", type: "email", required: true },
  { key: "company", label: "" },
  { key: "notes", label: "", type: "textarea" },
]

/**
 * A public booking page (Calendly / HubSpot meetings): the host with photo, title and meeting
 * name, a duration choice, the invitee's time zone, a month calendar of bookable days, the free
 * times of the chosen day (from the owner's availability minus busy times, buffers and notice),
 * a form, and the confirmation with an .ics download.
 *
 * Nothing is fetched: `busy` comes in, `onBook` receives the booking (sync or async). Variants:
 * `layout` "split" (three columns on wide screens) or "stacked"; `timeFormat` 12 or 24 hours.
 */
export function MeetingBookingPage({
  host,
  title,
  description,
  availability,
  busy = [],
  now,
  defaultTimeZone,
  questions,
  onBook,
  layout = "split",
  timeFormat = "24",
  location,
  locale = "en-US",
  labels: custom,
  className,
}: {
  host: { name: string; email: string; title?: string }
  title: string
  description?: React.ReactNode
  availability: Availability
  busy?: BusyInterval[]
  /** ISO date-time of now. */
  now: string
  /** The invitee's time zone; defaults to the owner's. */
  defaultTimeZone?: string
  questions?: BookingQuestion[]
  onBook: (booking: Booking) => void | Promise<void>
  layout?: "split" | "stacked"
  timeFormat?: "12" | "24"
  location?: string
  locale?: string
  labels?: Partial<MeetingBookingLabels>
  className?: string
}) {
  const labels = mergeLabels(MEETING_BOOKING_LABELS, custom)
  const [duration, setDuration] = React.useState(
    availability.durations[0] ?? 30
  )
  const [tz, setTz] = React.useState(defaultTimeZone ?? availability.timeZone)
  const [month, setMonth] = React.useState(now.slice(0, 7))
  const [date, setDate] = React.useState<string | null>(null)
  const [slot, setSlot] = React.useState<string | null>(null)
  const [busyState, setBusyState] = React.useState(false)
  const [done, setDone] = React.useState<Booking | null>(null)
  const zones = COMMON_TIME_ZONES.includes(tz)
    ? COMMON_TIME_ZONES
    : [tz, ...COMMON_TIME_ZONES]
  const form = (questions ?? DEFAULT_QUESTIONS).map((q) => ({
    ...q,
    label:
      q.label ||
      (labels[q.key as "name" | "email" | "company" | "notes"] ?? q.key),
  }))

  const fmtTime = (iso: string) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: timeFormat === "12",
      timeZone: tz,
    }).format(new Date(iso))
  const fmtDay = (d: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale ?? "en-US", {
      timeZone: "UTC",
      ...opts,
    }).format(new Date(`${d}T12:00:00Z`))

  // The month grid, Monday first.
  const first = new Date(`${month}-01T12:00:00Z`)
  const lead = (first.getUTCDay() + 6) % 7
  const daysIn = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)
  ).getUTCDate()
  const cells: (string | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from(
      { length: daysIn },
      (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`
    ),
  ]
  const slotsOf = (d: string) =>
    availableSlots(availability, d, duration, busy, now)
  const daySlots = date ? slotsOf(date) : []
  const canPrev = month > now.slice(0, 7)

  function shiftMonth(delta: number) {
    const d = new Date(`${month}-01T12:00:00Z`)
    d.setUTCMonth(d.getUTCMonth() + delta)
    setMonth(d.toISOString().slice(0, 7))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!slot) return
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries(
      form.map((q) => [q.key, String(data.get(q.key) ?? "")])
    )
    const booking: Booking = {
      start: slot,
      end: new Date(Date.parse(slot) + duration * 60000)
        .toISOString()
        .replace(".000", ""),
      duration,
      timeZone: tz,
      values,
    }
    setBusyState(true)
    try {
      await onBook(booking)
      setDone(booking)
    } finally {
      setBusyState(false)
    }
  }

  function downloadIcs() {
    if (!done) return
    const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d+/, "")
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//opngw//crm-meeting-scheduler//EN",
      "BEGIN:VEVENT",
      `UID:${stamp(done.start)}-${host.email}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(done.start)}`,
      `DTEND:${stamp(done.end)}`,
      `SUMMARY:${title}`,
      `ORGANIZER;CN=${host.name}:mailto:${host.email}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n")
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }))
    const a = document.createElement("a")
    a.href = url
    a.download = "meeting.ics"
    a.click()
    URL.revokeObjectURL(url)
  }

  const hostPanel = (
    <div className="flex flex-col gap-3">
      <UserAvatar
        name={host.name}
        email={host.email}
        className="size-12 rounded-full *:rounded-full *:text-base"
      />
      <div>
        <p className="text-sm text-muted-foreground">
          {host.name}
          {host.title ? ` · ${host.title}` : ""}
        </p>
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <ClockIcon className="size-4" />
        {fill(labels.minutes, { minutes: duration })}
      </p>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <VideoIcon className="size-4" />
        {location ?? labels.location}
      </p>
      {slot && (
        <p className="flex items-center gap-2 text-sm font-medium">
          <CalendarCheckIcon className="size-4 text-primary" />
          {fmtDay(date!, {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
          , {fmtTime(slot)}
        </p>
      )}
      {description && (
        <div className="text-sm text-muted-foreground">{description}</div>
      )}
      {availability.durations.length > 1 && !slot && (
        <div
          role="radiogroup"
          aria-label={labels.duration}
          className="flex flex-wrap gap-1.5"
        >
          {availability.durations.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={duration === d}
              onClick={() => {
                setDuration(d)
                setSlot(null)
              }}
              className={cn(
                "h-8 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                duration === d
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              )}
            >
              {fill(labels.minutes, { minutes: d })}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  if (done) {
    return (
      <section
        data-slot="meeting-booking"
        className={cn(
          "flex flex-col items-center gap-3 rounded-2xl border bg-card p-8 text-center",
          className
        )}
      >
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CalendarCheckIcon className="size-6" />
        </span>
        <h2 className="text-xl font-semibold" role="status">
          {labels.confirmed}
        </h2>
        <p className="text-sm">
          <span className="font-medium">{title}</span> · {host.name}
        </p>
        <p className="text-sm">
          {new Intl.DateTimeFormat(locale ?? "en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: tz,
          }).format(new Date(done.start))}{" "}
          · {fmtTime(done.start)}–{fmtTime(done.end)} ({tz})
        </p>
        <p className="text-sm text-muted-foreground">
          {fill(labels.confirmedHint, { email: done.values.email ?? "" })}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={downloadIcs}>
            {labels.addToCalendar}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setDone(null)
              setSlot(null)
            }}
          >
            {labels.bookAnother}
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      data-slot="meeting-booking"
      className={cn(
        "grid gap-6 rounded-2xl border bg-card p-4 sm:p-6",
        layout === "split" && "lg:grid-cols-[16rem_1fr]",
        className
      )}
    >
      <div className={cn(layout === "split" && "lg:border-r lg:pr-6")}>
        {hostPanel}
      </div>
      {slot ? (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={labels.back}
              onClick={() => setSlot(null)}
            >
              <ArrowLeftIcon />
            </Button>
            <h2 className="text-base font-semibold">{labels.details}</h2>
          </div>
          {form.map((q) => (
            <label
              key={q.key}
              className="flex flex-col gap-1.5 text-sm font-medium"
            >
              <span>
                {q.label}
                {q.required && (
                  <span className="text-destructive" aria-hidden>
                    {" "}
                    *
                  </span>
                )}
              </span>
              {q.type === "textarea" ? (
                <Textarea name={q.key} rows={3} required={q.required} />
              ) : (
                <Input
                  name={q.key}
                  type={q.type ?? "text"}
                  required={q.required}
                  autoComplete={
                    q.key === "email"
                      ? "email"
                      : q.key === "name"
                        ? "name"
                        : undefined
                  }
                />
              )}
            </label>
          ))}
          <Button type="submit" disabled={busyState} className="w-fit">
            {busyState ? labels.booking : labels.confirm}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <h2 className="text-base font-semibold">{labels.pickDate}</h2>
          <div className={cn("grid gap-6", date && "md:grid-cols-[1fr_12rem]")}>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.previousMonth}
                  disabled={!canPrev}
                  onClick={() => shiftMonth(-1)}
                >
                  <ChevronLeftIcon />
                </Button>
                <span className="text-sm font-medium" aria-live="polite">
                  {fmtDay(`${month}-01`, { month: "long", year: "numeric" })}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={labels.nextMonth}
                  onClick={() => shiftMonth(1)}
                >
                  <ChevronRightIcon />
                </Button>
              </div>
              <div
                className="grid grid-cols-7 gap-1 text-center"
                role="group"
                aria-label={labels.pickDate}
              >
                {Array.from({ length: 7 }, (_, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="py-1 text-xs text-muted-foreground"
                  >
                    {fmtDay(`2026-11-${String(2 + i).padStart(2, "0")}`, {
                      weekday: "short",
                    })}
                  </span>
                ))}
                {cells.map((d, i) => {
                  if (!d) return <span key={`e${i}`} />
                  const has = slotsOf(d).length > 0
                  const label = fill(
                    has ? labels.available : labels.unavailable,
                    {
                      date: fmtDay(d, {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      }),
                    }
                  )
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-label={label}
                      aria-pressed={date === d}
                      disabled={!has}
                      onClick={() => setDate(d)}
                      className={cn(
                        "mx-auto inline-flex size-10 items-center justify-center rounded-full text-sm tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        has
                          ? "bg-primary/10 font-semibold text-primary hover:bg-primary/20"
                          : "text-muted-foreground/50",
                        date === d &&
                          "bg-primary text-primary-foreground hover:bg-primary",
                        d === now.slice(0, 10) && "underline underline-offset-4"
                      )}
                    >
                      {Number(d.slice(8))}
                    </button>
                  )
                })}
              </div>
              <label className="mt-4 flex items-center gap-2 text-sm">
                <GlobeIcon className="size-4 text-muted-foreground" />
                <span className="sr-only">{labels.timeZone}</span>
                <NativeSelect
                  size="sm"
                  value={tz}
                  onChange={(e) => setTz(e.target.value)}
                  aria-label={labels.timeZone}
                >
                  {zones.map((z) => (
                    <NativeSelectOption key={z} value={z}>
                      {z.replace(/_/g, " ")}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
            </div>
            {date && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">
                  {fmtDay(date, {
                    weekday: "long",
                    day: "numeric",
                    month: "short",
                  })}
                </p>
                {daySlots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {labels.noSlots}
                  </p>
                ) : (
                  <ul className="flex max-h-80 flex-col gap-1.5 overflow-y-auto pr-1">
                    {daySlots.map((s) => (
                      <li key={s}>
                        <Button
                          variant="outline"
                          className="w-full border-primary/40 font-semibold text-primary hover:bg-primary/10"
                          aria-label={fill(labels.slot, { time: fmtTime(s) })}
                          onClick={() => setSlot(s)}
                        >
                          {fmtTime(s)}
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Availability settings
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the availability settings. */
export interface AvailabilitySettingsLabels {
  title: string
  description: string
  link: string
  copy: string
  copied: string
  weekly: string
  /** Weekday names, Sunday first. */
  weekdays: string[]
  unavailable: string
  addRange: string
  removeRange: string
  from: string
  to: string
  durations: string
  /** `{minutes}`. */
  minutes: string
  rules: string
  buffer: string
  notice: string
  window: string
  hours: string
  days: string
  timeZone: string
  overlap: string
}

export const AVAILABILITY_SETTINGS_LABELS: AvailabilitySettingsLabels = {
  title: "Availability",
  description: "When people can book meetings with you.",
  link: "Booking link",
  copy: "Copy link",
  copied: "Copied",
  weekly: "Weekly hours",
  weekdays: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  unavailable: "Unavailable",
  addRange: "Add time range",
  removeRange: "Remove time range",
  from: "From",
  to: "To",
  durations: "Meeting lengths",
  minutes: "{minutes} min",
  rules: "Scheduling rules",
  buffer: "Buffer before and after (min)",
  notice: "Minimum notice (hours)",
  window: "Bookable days ahead",
  hours: "hours",
  days: "days",
  timeZone: "Time zone",
  overlap: "Time ranges overlap or end before they start.",
}

/**
 * The owner side of meeting links (HubSpot / Calendly availability): the booking link with copy,
 * weekly hours per weekday (several ranges, toggled off for days off), the meeting lengths
 * offered, buffer, minimum notice, booking window and time zone. Every edit goes to `onChange`.
 *
 * Variants: `sections` picks link, weekly, durations and rules; `weekStartsOn` 0 or 1.
 */
export function AvailabilitySettings({
  value,
  onChange,
  link,
  durationOptions = [15, 30, 45, 60, 90],
  sections = ["link", "weekly", "durations", "rules"],
  weekStartsOn = 1,
  labels: custom,
  className,
}: {
  value: Availability
  onChange: (value: Availability) => void
  /** The public URL of the booking page. */
  link?: string
  durationOptions?: number[]
  sections?: ("link" | "weekly" | "durations" | "rules")[]
  weekStartsOn?: 0 | 1
  labels?: Partial<AvailabilitySettingsLabels>
  className?: string
}) {
  const labels = mergeLabels(AVAILABILITY_SETTINGS_LABELS, custom)
  const [copied, setCopied] = React.useState(false)
  const days = Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7)
  const zones = COMMON_TIME_ZONES.includes(value.timeZone)
    ? COMMON_TIME_ZONES
    : [value.timeZone, ...COMMON_TIME_ZONES]

  const setDay = (day: number, ranges: TimeRange[]) =>
    onChange({ ...value, weekly: { ...value.weekly, [day]: ranges } })
  const invalid = (ranges: TimeRange[]) => {
    const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start))
    return sorted.some(
      (r, i) => r.end <= r.start || (i > 0 && r.start < sorted[i - 1]!.end)
    )
  }

  return (
    <section
      data-slot="availability-settings"
      className={cn("flex flex-col gap-5", className)}
    >
      <header>
        <h2 className="text-base font-semibold">{labels.title}</h2>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </header>
      {sections.includes("link") && link && (
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{labels.link}</span>
          <div className="flex gap-2">
            <Input
              readOnly
              value={link}
              aria-label={labels.link}
              className="font-mono text-xs"
              onFocus={(e) => e.currentTarget.select()}
            />
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                } catch {
                  setCopied(false)
                }
              }}
            >
              <CopyIcon />
              <span aria-live="polite">
                {copied ? labels.copied : labels.copy}
              </span>
            </Button>
          </div>
        </div>
      )}
      {sections.includes("weekly") && (
        <fieldset className="flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-3">
          <legend className="px-1 text-sm font-semibold">
            {labels.weekly}
          </legend>
          {days.map((day) => {
            const ranges = value.weekly[day] ?? []
            const on = ranges.length > 0
            return (
              <div
                key={day}
                className="flex flex-wrap items-start gap-3 border-b py-2 last:border-0"
              >
                <label className="flex w-36 items-center gap-2 pt-1 text-sm font-medium">
                  <Switch
                    checked={on}
                    onCheckedChange={(c) =>
                      setDay(day, c ? [{ start: "09:00", end: "17:00" }] : [])
                    }
                  />
                  {labels.weekdays[day]}
                </label>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {!on && (
                    <span className="pt-1 text-sm text-muted-foreground">
                      {labels.unavailable}
                    </span>
                  )}
                  {ranges.map((r, i) => (
                    <div key={i} className="flex min-w-0 items-center gap-1.5">
                      <Input
                        type="time"
                        aria-label={`${labels.weekdays[day]} ${labels.from}`}
                        value={r.start}
                        step={900}
                        onChange={(e) =>
                          setDay(
                            day,
                            ranges.map((x, j) =>
                              j === i ? { ...x, start: e.target.value } : x
                            )
                          )
                        }
                        className="h-8 w-28 min-w-0 shrink"
                      />
                      <span className="text-muted-foreground">–</span>
                      <Input
                        type="time"
                        aria-label={`${labels.weekdays[day]} ${labels.to}`}
                        value={r.end}
                        step={900}
                        onChange={(e) =>
                          setDay(
                            day,
                            ranges.map((x, j) =>
                              j === i ? { ...x, end: e.target.value } : x
                            )
                          )
                        }
                        className="h-8 w-28 min-w-0 shrink"
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={labels.removeRange}
                        onClick={() =>
                          setDay(
                            day,
                            ranges.filter((_, j) => j !== i)
                          )
                        }
                      >
                        <XIcon />
                      </Button>
                      {i === ranges.length - 1 && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={labels.addRange}
                          onClick={() =>
                            setDay(day, [
                              ...ranges,
                              {
                                start: r.end,
                                end: hhmm(
                                  Math.min(24 * 60 - 1, minutes(r.end) + 60)
                                ),
                              },
                            ])
                          }
                        >
                          <PlusIcon />
                        </Button>
                      )}
                    </div>
                  ))}
                  {invalid(ranges) && (
                    <p role="alert" className="text-xs text-destructive">
                      {labels.overlap}
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </fieldset>
      )}
      {sections.includes("durations") && (
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">
            {labels.durations}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {durationOptions.map((d) => {
              const on = value.durations.includes(d)
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const next = on
                      ? value.durations.filter((x) => x !== d)
                      : [...value.durations, d].sort((a, b) => a - b)
                    if (next.length) onChange({ ...value, durations: next })
                  }}
                  className={cn(
                    "h-8 rounded-full border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    on
                      ? "border-primary bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  {fill(labels.minutes, { minutes: d })}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}
      {sections.includes("rules") && (
        <fieldset className="grid min-w-0 gap-3 rounded-xl border bg-card p-3 sm:grid-cols-2">
          <legend className="px-1 text-sm font-semibold">{labels.rules}</legend>
          <label className="flex flex-col gap-1.5 text-sm">
            {labels.buffer}
            <Input
              type="number"
              min={0}
              step={5}
              value={value.buffer}
              onChange={(e) =>
                onChange({
                  ...value,
                  buffer: Math.max(0, Number(e.target.value)),
                })
              }
              className="w-28"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            {labels.notice}
            <Input
              type="number"
              min={0}
              value={value.notice}
              onChange={(e) =>
                onChange({
                  ...value,
                  notice: Math.max(0, Number(e.target.value)),
                })
              }
              className="w-28"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            {labels.window}
            <Input
              type="number"
              min={1}
              value={value.window}
              onChange={(e) =>
                onChange({
                  ...value,
                  window: Math.max(1, Number(e.target.value)),
                })
              }
              className="w-28"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            {labels.timeZone}
            <NativeSelect
              value={value.timeZone}
              onChange={(e) => onChange({ ...value, timeZone: e.target.value })}
            >
              {zones.map((z) => (
                <NativeSelectOption key={z} value={z}>
                  {z.replace(/_/g, " ")}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </fieldset>
      )}
    </section>
  )
}
