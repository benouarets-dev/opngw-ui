"use client"

import {
  BellIcon,
  CalendarSearchIcon,
  CrownIcon,
  PaperclipIcon,
  PlusIcon,
  RepeatIcon,
  Trash2Icon,
  VideoIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import { FreeBusy, type FreeBusyResult } from "@/components/opngw/free-busy"
import {
  type GwAttendee,
  type GwCalendar,
  type GwEvent,
  type GwRsvp,
  dateToZoned,
  describeRRule,
  itemColor,
  parseRRule,
  type RRule,
  stringifyRRule,
  type Weekday,
  WEEKDAYS,
  zonedToDate,
} from "@/components/opngw/groupware-shared"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type RepeatKind =
  | "none"
  | "daily"
  | "weekdays"
  | "weekly"
  | "monthlyDate"
  | "monthlyNth"
  | "yearly"

export interface EventEditorLabels {
  editor: string
  title: string
  titlePlaceholder: string
  calendar: string
  location: string
  videoLink: string
  addVideoLink: string
  allDay: string
  start: string
  end: string
  timeZone: string
  repeat: string
  repeatKinds: Record<RepeatKind, string>
  every: string
  intervalUnit: Record<"daily" | "weekly" | "monthly" | "yearly", string>
  ends: string
  endsNever: string
  endsAfter: string
  endsOn: string
  occurrences: string
  exceptions: string
  removeException: string
  reminders: string
  addReminder: string
  reminderOptions: Record<string, string>
  emailReminder: string
  availability: string
  availabilityOptions: Record<NonNullable<GwEvent["availability"]>, string>
  attendees: string
  addAttendee: string
  organizer: string
  optional: string
  removeAttendee: string
  rsvp: Record<GwRsvp, string>
  findTime: string
  attachments: string
  attach: string
  removeAttachment: string
  description: string
  save: string
  cancel: string
  delete: string
  endBeforeStart: string
}

export const EVENT_EDITOR_LABELS: EventEditorLabels = {
  editor: "Event",
  title: "Title",
  titlePlaceholder: "Add a title",
  calendar: "Calendar",
  location: "Location",
  videoLink: "Video call",
  addVideoLink: "Add video call",
  allDay: "All day",
  start: "Starts",
  end: "Ends",
  timeZone: "Time zone",
  repeat: "Repeat",
  repeatKinds: {
    none: "Does not repeat",
    daily: "Daily",
    weekdays: "Every weekday (Mon–Fri)",
    weekly: "Weekly on…",
    monthlyDate: "Monthly on the same date",
    monthlyNth: "Monthly on the same weekday",
    yearly: "Yearly",
  },
  every: "Every",
  intervalUnit: {
    daily: "days",
    weekly: "weeks",
    monthly: "months",
    yearly: "years",
  },
  ends: "Ends",
  endsNever: "Never",
  endsAfter: "After",
  endsOn: "On",
  occurrences: "occurrences",
  exceptions: "Skipped dates",
  removeException: "Restore {date}",
  reminders: "Reminders",
  addReminder: "Add reminder",
  reminderOptions: {
    "0": "At start",
    "5": "5 minutes before",
    "10": "10 minutes before",
    "15": "15 minutes before",
    "30": "30 minutes before",
    "60": "1 hour before",
    "1440": "1 day before",
    "10080": "1 week before",
  },
  emailReminder: "By e-mail",
  availability: "Show me as",
  availabilityOptions: {
    busy: "Busy",
    free: "Free",
    tentative: "Tentative",
    away: "Away",
  },
  attendees: "Guests",
  addAttendee: "Add guest by e-mail",
  organizer: "Organizer",
  optional: "Optional",
  removeAttendee: "Remove {email}",
  rsvp: {
    "needs-action": "Awaiting",
    accepted: "Accepted",
    tentative: "Maybe",
    declined: "Declined",
  },
  findTime: "Find a time",
  attachments: "Attachments",
  attach: "Attach file",
  removeAttachment: "Remove {name}",
  description: "Description",
  save: "Save",
  cancel: "Cancel",
  delete: "Delete event",
  endBeforeStart: "The event must end after it starts.",
}

const select =
  "h-8 min-w-0 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

function repeatKindOf(rule: RRule | undefined): RepeatKind {
  if (!rule) return "none"
  if (rule.freq === "DAILY") return "daily"
  if (rule.freq === "WEEKLY") {
    const days = rule.byDay
      ?.map((d) => d.day)
      .sort()
      .join(",")
    return days === "FR,MO,TH,TU,WE" && rule.interval === 1
      ? "weekdays"
      : "weekly"
  }
  if (rule.freq === "MONTHLY")
    return rule.byDay?.length ? "monthlyNth" : "monthlyDate"
  return "yearly"
}

const RSVP_TONE: Record<GwRsvp, string> = {
  accepted: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  tentative: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  declined: "bg-destructive/10 text-destructive",
  "needs-action": "bg-muted text-muted-foreground",
}

/**
 * An event form (VEVENT): title, calendar, location and video link, all-day, start and end in a
 * time zone, recurrence (daily, weekdays, weekly on days, monthly by date or by weekday, yearly;
 * every N; ends never, after N or on a date; skipped dates), reminders, availability, guests
 * with RSVP and organizer, a free/busy scheduling assistant, attachments and description.
 */
export function EventEditor({
  defaultValue,
  calendars,
  onSave,
  onCancel,
  onDelete,
  onLookupFreeBusy,
  onCreateVideoLink,
  onSearchContacts,
  me,
  timeZones,
  locale,
  labels: custom,
  className,
}: {
  /** The event to edit (a new one has an id the caller picked). */
  defaultValue: GwEvent
  calendars: GwCalendar[]
  onSave: (event: GwEvent) => void
  onCancel?: () => void
  onDelete?: (event: GwEvent) => void
  /** Enables "Find a time". */
  onLookupFreeBusy?: (
    emails: string[],
    from: Date,
    to: Date
  ) => Promise<FreeBusyResult> | FreeBusyResult
  /** Returns a meeting URL for "Add video call". */
  onCreateVideoLink?: () => string
  /** Suggestions for the guest field. */
  onSearchContacts?: (
    query: string
  ) =>
    | Promise<{ name?: string; email: string }[]>
    | { name?: string; email: string }[]
  /** The organizer when the event has none. */
  me?: GwAttendee
  /** Choices for the zone select; defaults to `Intl.supportedValuesOf("timeZone")`. */
  timeZones?: string[]
  locale?: string
  labels?: Partial<EventEditorLabels>
  className?: string
}) {
  const labels: EventEditorLabels = { ...EVENT_EDITOR_LABELS, ...custom }
  const id = React.useId()
  const zones =
    timeZones ??
    (typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : ["UTC"])
  const [event, setEvent] = React.useState<GwEvent>(() => ({
    timeZone: "UTC",
    organizer: defaultValue.attendees?.length
      ? (defaultValue.organizer ?? me)
      : defaultValue.organizer,
    availability: "busy",
    ...defaultValue,
  }))
  const tz = event.timeZone ?? "UTC"
  const [wall, setWall] = React.useState(() => ({
    start: dateToZoned(
      new Date(defaultValue.start),
      defaultValue.timeZone ?? "UTC"
    ),
    end: dateToZoned(
      new Date(defaultValue.end),
      defaultValue.timeZone ?? "UTC"
    ),
  }))
  const [findTime, setFindTime] = React.useState(false)
  const [guest, setGuest] = React.useState("")
  const [suggestions, setSuggestions] = React.useState<
    { name?: string; email: string }[]
  >([])
  const [error, setError] = React.useState("")
  const fileInput = React.useRef<HTMLInputElement>(null)
  const set = (p: Partial<GwEvent>) => setEvent((e) => ({ ...e, ...p }))

  const rule = event.rrule ? parseRRule(event.rrule) : undefined
  const kind = repeatKindOf(rule)
  const startDate = zonedToDate(wall.start, tz)
  const setRule = (next: RRule | undefined) =>
    set({ rrule: next ? stringifyRRule(next) : undefined })
  const ordinal = Math.ceil(startDate.getDate() / 7)
  const lastWeek =
    startDate.getDate() + 7 >
    new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0).getDate()
  const chooseKind = (k: RepeatKind) => {
    const keep = { count: rule?.count, until: rule?.until }
    const day = WEEKDAYS[startDate.getDay()]
    const next: Record<RepeatKind, RRule | undefined> = {
      none: undefined,
      daily: { freq: "DAILY", interval: 1, ...keep },
      weekdays: {
        freq: "WEEKLY",
        interval: 1,
        byDay: (["MO", "TU", "WE", "TH", "FR"] as Weekday[]).map((d) => ({
          day: d,
        })),
        ...keep,
      },
      weekly: { freq: "WEEKLY", interval: 1, byDay: [{ day }], ...keep },
      monthlyDate: {
        freq: "MONTHLY",
        interval: 1,
        byMonthDay: [startDate.getDate()],
        ...keep,
      },
      monthlyNth: {
        freq: "MONTHLY",
        interval: 1,
        byDay: [{ day, nth: lastWeek && ordinal > 4 ? -1 : ordinal }],
        ...keep,
      },
      yearly: { freq: "YEARLY", interval: 1, ...keep },
    }
    setRule(next[k])
  }
  const duration = Math.max(
    15,
    Math.round(
      (zonedToDate(wall.end, tz).getTime() - startDate.getTime()) / 60_000
    )
  )

  const attendees = event.attendees ?? []
  const addGuest = (g: { name?: string; email: string }) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email)) return
    if (attendees.some((a) => a.email.toLowerCase() === g.email.toLowerCase()))
      return
    set({
      attendees: [
        ...attendees,
        { ...g, rsvp: "needs-action", role: "required" },
      ],
      organizer: event.organizer ?? me,
    })
    setGuest("")
    setSuggestions([])
  }
  const searchGuests = async (q: string) => {
    if (!onSearchContacts || q.length < 1) return setSuggestions([])
    const found = await onSearchContacts(q)
    setSuggestions(
      found
        .filter((f) => !attendees.some((a) => a.email === f.email))
        .slice(0, 5)
    )
  }

  const save = () => {
    const s = event.allDay
      ? zonedToDate(`${wall.start.slice(0, 10)}T00:00`, tz)
      : zonedToDate(wall.start, tz)
    const e = event.allDay
      ? zonedToDate(`${wall.end.slice(0, 10)}T00:00`, tz)
      : zonedToDate(wall.end, tz)
    const end = event.allDay && e <= s ? new Date(s.getTime() + 86_400_000) : e
    if (end <= s) {
      setError(labels.endBeforeStart)
      return
    }
    onSave({
      ...event,
      title: event.title.trim() || labels.titlePlaceholder,
      start: s.toISOString(),
      end: end.toISOString(),
    })
  }
  const moveTo = (start: Date) => {
    const len =
      zonedToDate(wall.end, tz).getTime() -
      zonedToDate(wall.start, tz).getTime()
    setWall({
      start: dateToZoned(start, tz),
      end: dateToZoned(new Date(start.getTime() + len), tz),
    })
  }

  const row =
    "grid items-start gap-x-3 gap-y-1.5 @md/event:grid-cols-[7.5rem_minmax(0,1fr)]"
  const lbl = "pt-1.5 text-sm text-muted-foreground"

  return (
    <form
      aria-label={labels.editor}
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      className={cn("@container/event flex flex-col gap-4 text-sm", className)}
    >
      <Input
        aria-label={labels.title}
        placeholder={labels.titlePlaceholder}
        value={event.title}
        autoFocus
        onChange={(e) => set({ title: e.target.value })}
        className="h-10 text-base font-medium"
      />
      <div className={row}>
        <label htmlFor={`${id}-cal`} className={lbl}>
          {labels.calendar}
        </label>
        <div className="flex items-center gap-2">
          <span
            className="size-3 shrink-0 rounded-full"
            style={{
              backgroundColor: itemColor(
                calendars.find((c) => c.id === event.calendarId),
                Math.max(
                  0,
                  calendars.findIndex((c) => c.id === event.calendarId)
                )
              ),
            }}
          />
          <select
            id={`${id}-cal`}
            className={cn(select, "flex-1")}
            value={event.calendarId}
            onChange={(e) => set({ calendarId: e.target.value })}
          >
            {calendars
              .filter((c) => !c.readOnly)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>
      </div>
      <div className={row}>
        <span className={lbl}>{labels.start}</span>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              aria-label={labels.start}
              type={event.allDay ? "date" : "datetime-local"}
              value={event.allDay ? wall.start.slice(0, 10) : wall.start}
              onChange={(e) => {
                const v = event.allDay
                  ? `${e.target.value}T00:00`
                  : e.target.value
                if (!v) return
                const len =
                  zonedToDate(wall.end, tz).getTime() -
                  zonedToDate(wall.start, tz).getTime()
                setWall({
                  start: v,
                  end: dateToZoned(
                    new Date(zonedToDate(v, tz).getTime() + len),
                    tz
                  ),
                })
                setError("")
              }}
              className="w-auto"
            />
            <span className="text-muted-foreground">–</span>
            <Input
              aria-label={labels.end}
              type={event.allDay ? "date" : "datetime-local"}
              value={event.allDay ? wall.end.slice(0, 10) : wall.end}
              onChange={(e) => {
                const v = event.allDay
                  ? `${e.target.value}T00:00`
                  : e.target.value
                if (!v) return
                setWall((w) => ({ ...w, end: v }))
                setError("")
              }}
              className="w-auto"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2">
              <Switch
                checked={!!event.allDay}
                onCheckedChange={(allDay) => set({ allDay })}
              />
              {labels.allDay}
            </label>
            {!event.allDay ? (
              <label className="flex min-w-0 items-center gap-2">
                <span className="text-muted-foreground">{labels.timeZone}</span>
                <select
                  className={cn(select, "max-w-56")}
                  value={tz}
                  onChange={(e) => {
                    // Keep the instant, show it in the new zone.
                    const zone = e.target.value
                    setWall({
                      start: dateToZoned(zonedToDate(wall.start, tz), zone),
                      end: dateToZoned(zonedToDate(wall.end, tz), zone),
                    })
                    set({ timeZone: zone })
                  }}
                >
                  {(zones.includes(tz) ? zones : [tz, ...zones]).map((z) => (
                    <option key={z} value={z}>
                      {z.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          {error ? (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          ) : null}
        </div>
      </div>
      <div className={row}>
        <label
          htmlFor={`${id}-repeat`}
          className={cn(lbl, "flex items-center gap-1.5")}
        >
          <RepeatIcon className="size-3.5" /> {labels.repeat}
        </label>
        <div className="flex flex-col gap-2">
          <select
            id={`${id}-repeat`}
            className={select}
            value={kind}
            onChange={(e) => chooseKind(e.target.value as RepeatKind)}
          >
            {(Object.keys(labels.repeatKinds) as RepeatKind[]).map((k) => (
              <option key={k} value={k}>
                {labels.repeatKinds[k]}
              </option>
            ))}
          </select>
          {rule ? (
            <div className="flex flex-col gap-2 rounded-lg border p-3">
              {kind !== "weekdays" ? (
                <label className="flex items-center gap-2">
                  {labels.every}
                  <Input
                    type="number"
                    min={1}
                    max={99}
                    value={rule.interval}
                    onChange={(e) =>
                      setRule({
                        ...rule,
                        interval: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="h-8 w-16"
                  />
                  {labels.intervalUnit[rule.freq.toLowerCase() as "daily"]}
                </label>
              ) : null}
              {kind === "weekly" ? (
                <div
                  role="group"
                  aria-label={labels.repeatKinds.weekly}
                  className="flex flex-wrap gap-1"
                >
                  {(
                    ["MO", "TU", "WE", "TH", "FR", "SA", "SU"] as Weekday[]
                  ).map((d) => {
                    const on = !!rule.byDay?.some((b) => b.day === d)
                    return (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          const byDay = on
                            ? (rule.byDay ?? []).filter((b) => b.day !== d)
                            : [...(rule.byDay ?? []), { day: d }]
                          if (byDay.length) setRule({ ...rule, byDay })
                        }}
                        className={cn(
                          "grid size-8 place-items-center rounded-full border text-xs font-medium",
                          on
                            ? "border-primary bg-primary text-primary-foreground"
                            : "hover:bg-muted"
                        )}
                      >
                        {new Intl.DateTimeFormat(locale ?? "en-US", {
                          weekday: "narrow",
                        }).format(new Date(2026, 0, 4 + WEEKDAYS.indexOf(d)))}
                      </button>
                    )
                  })}
                </div>
              ) : null}
              <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <legend className="sr-only">{labels.ends}</legend>
                <span className="text-muted-foreground">{labels.ends}</span>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name={`${id}-ends`}
                    checked={!rule.count && !rule.until}
                    onChange={() =>
                      setRule({ ...rule, count: undefined, until: undefined })
                    }
                  />
                  {labels.endsNever}
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name={`${id}-ends`}
                    checked={!!rule.count}
                    onChange={() =>
                      setRule({ ...rule, count: 10, until: undefined })
                    }
                  />
                  {labels.endsAfter}
                  <Input
                    type="number"
                    min={1}
                    disabled={!rule.count}
                    value={rule.count ?? 10}
                    onChange={(e) =>
                      setRule({
                        ...rule,
                        count: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="h-8 w-16"
                  />
                  {labels.occurrences}
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name={`${id}-ends`}
                    checked={!!rule.until}
                    onChange={() =>
                      setRule({
                        ...rule,
                        count: undefined,
                        until: new Date(
                          startDate.getTime() + 90 * 86_400_000
                        ).toISOString(),
                      })
                    }
                  />
                  {labels.endsOn}
                  <Input
                    type="date"
                    disabled={!rule.until}
                    value={rule.until ? rule.until.slice(0, 10) : ""}
                    onChange={(e) =>
                      e.target.value &&
                      setRule({
                        ...rule,
                        count: undefined,
                        until: new Date(
                          `${e.target.value}T23:59:59`
                        ).toISOString(),
                      })
                    }
                    className="h-8 w-auto"
                  />
                </label>
              </fieldset>
              <p className="text-xs text-muted-foreground">
                {describeRRule(stringifyRRule(rule), { locale })}
              </p>
              {event.exdates?.length ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    {labels.exceptions}
                  </span>
                  {event.exdates.map((d) => {
                    const text = new Intl.DateTimeFormat(locale ?? "en-US", {
                      dateStyle: "medium",
                    }).format(new Date(d))
                    return (
                      <Badge key={d} variant="outline" className="gap-1">
                        {text}
                        <button
                          type="button"
                          aria-label={labels.removeException.replace(
                            "{date}",
                            text
                          )}
                          onClick={() =>
                            set({
                              exdates: event.exdates?.filter((x) => x !== d),
                            })
                          }
                        >
                          <XIcon />
                        </button>
                      </Badge>
                    )
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <div className={row}>
        <label htmlFor={`${id}-loc`} className={lbl}>
          {labels.location}
        </label>
        <Input
          id={`${id}-loc`}
          value={event.location ?? ""}
          onChange={(e) => set({ location: e.target.value || undefined })}
        />
      </div>
      <div className={row}>
        <label
          htmlFor={`${id}-video`}
          className={cn(lbl, "flex items-center gap-1.5")}
        >
          <VideoIcon className="size-3.5" /> {labels.videoLink}
        </label>
        <div className="flex gap-2">
          <Input
            id={`${id}-video`}
            type="url"
            placeholder="https://"
            value={event.videoUrl ?? ""}
            onChange={(e) => set({ videoUrl: e.target.value || undefined })}
          />
          {onCreateVideoLink && !event.videoUrl ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => set({ videoUrl: onCreateVideoLink() })}
            >
              {labels.addVideoLink}
            </Button>
          ) : null}
        </div>
      </div>
      <div className={row}>
        <span className={lbl}>{labels.attendees}</span>
        <div className="flex flex-col gap-2">
          <div className="relative">
            <Input
              aria-label={labels.addAttendee}
              placeholder={labels.addAttendee}
              type="email"
              value={guest}
              onChange={(e) => {
                setGuest(e.target.value)
                searchGuests(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addGuest(suggestions[0] ?? { email: guest.trim() })
                }
              }}
            />
            {suggestions.length ? (
              <ul
                role="listbox"
                aria-label={labels.attendees}
                className="absolute top-full z-50 mt-1 w-full rounded-lg border bg-popover p-1 shadow-md"
              >
                {suggestions.map((s) => (
                  <li
                    key={s.email}
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      addGuest(s)
                    }}
                    className="cursor-pointer rounded-md px-2 py-1.5 hover:bg-accent"
                  >
                    <span className="font-medium">{s.name ?? s.email}</span>{" "}
                    <span className="text-xs text-muted-foreground">
                      {s.email}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {attendees.length ? (
            <ul className="flex flex-col divide-y rounded-lg border">
              {event.organizer ? (
                <li className="flex items-center gap-2 px-3 py-2">
                  <CrownIcon
                    className="size-3.5 text-amber-500"
                    aria-label={labels.organizer}
                  />
                  <span className="min-w-0 flex-1 truncate">
                    {event.organizer.name ?? event.organizer.email}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {labels.organizer}
                  </span>
                </li>
              ) : null}
              {attendees.map((a) => (
                <li
                  key={a.email}
                  className="flex flex-wrap items-center gap-2 px-3 py-2"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{a.name ?? a.email}</span>
                    {a.name ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {a.email}
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-xs font-medium",
                      RSVP_TONE[a.rsvp ?? "needs-action"]
                    )}
                  >
                    {labels.rsvp[a.rsvp ?? "needs-action"]}
                  </span>
                  <label className="flex items-center gap-1 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={a.role === "optional"}
                      onChange={(e) =>
                        set({
                          attendees: attendees.map((x) =>
                            x.email === a.email
                              ? {
                                  ...x,
                                  role: e.target.checked
                                    ? "optional"
                                    : "required",
                                }
                              : x
                          ),
                        })
                      }
                    />
                    {labels.optional}
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={labels.removeAttendee.replace(
                      "{email}",
                      a.email
                    )}
                    onClick={() =>
                      set({
                        attendees: attendees.filter((x) => x.email !== a.email),
                      })
                    }
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
          {onLookupFreeBusy && attendees.length ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                aria-expanded={findTime}
                onClick={() => setFindTime((f) => !f)}
              >
                <CalendarSearchIcon /> {labels.findTime}
              </Button>
              {findTime ? (
                <FreeBusy
                  attendees={[
                    ...(event.organizer ? [event.organizer] : []),
                    ...attendees,
                  ]}
                  start={startDate}
                  duration={duration}
                  onPick={moveTo}
                  onLookup={onLookupFreeBusy}
                  locale={locale}
                  className="rounded-lg border p-3"
                />
              ) : null}
            </>
          ) : null}
        </div>
      </div>
      <div className={row}>
        <span className={cn(lbl, "flex items-center gap-1.5")}>
          <BellIcon className="size-3.5" /> {labels.reminders}
        </span>
        <div className="flex flex-col gap-2">
          {(event.reminders ?? []).map((r, i) => (
            <div key={i} className="flex items-center gap-2">
              <select
                className={select}
                aria-label={labels.reminders}
                value={String(r.minutes)}
                onChange={(e) =>
                  set({
                    reminders: event.reminders?.map((x, j) =>
                      j === i ? { ...x, minutes: Number(e.target.value) } : x
                    ),
                  })
                }
              >
                {Object.entries(labels.reminderOptions).map(([m, text]) => (
                  <option key={m} value={m}>
                    {text}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={r.method === "email"}
                  onChange={(e) =>
                    set({
                      reminders: event.reminders?.map((x, j) =>
                        j === i
                          ? {
                              ...x,
                              method: e.target.checked ? "email" : "display",
                            }
                          : x
                      ),
                    })
                  }
                />
                {labels.emailReminder}
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={labels.reminderOptions[String(r.minutes)]}
                onClick={() =>
                  set({ reminders: event.reminders?.filter((_, j) => j !== i) })
                }
              >
                <XIcon />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-fit"
            onClick={() =>
              set({
                reminders: [
                  ...(event.reminders ?? []),
                  { minutes: 10, method: "display" },
                ],
              })
            }
          >
            <PlusIcon /> {labels.addReminder}
          </Button>
        </div>
      </div>
      <div className={row}>
        <label htmlFor={`${id}-avail`} className={lbl}>
          {labels.availability}
        </label>
        <select
          id={`${id}-avail`}
          className={cn(select, "w-fit")}
          value={event.availability ?? "busy"}
          onChange={(e) =>
            set({ availability: e.target.value as GwEvent["availability"] })
          }
        >
          {Object.entries(labels.availabilityOptions).map(([k, text]) => (
            <option key={k} value={k}>
              {text}
            </option>
          ))}
        </select>
      </div>
      <div className={row}>
        <span className={cn(lbl, "flex items-center gap-1.5")}>
          <PaperclipIcon className="size-3.5" /> {labels.attachments}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {(event.attachments ?? []).map((a) => (
            <Badge key={a.name} variant="outline" className="gap-1">
              {a.name}
              <button
                type="button"
                aria-label={labels.removeAttachment.replace("{name}", a.name)}
                onClick={() =>
                  set({
                    attachments: event.attachments?.filter((x) => x !== a),
                  })
                }
              >
                <XIcon />
              </button>
            </Badge>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => fileInput.current?.click()}
          >
            <PlusIcon /> {labels.attach}
          </Button>
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              set({
                attachments: [
                  ...(event.attachments ?? []),
                  ...files.map((f) => ({
                    name: f.name,
                    size: f.size,
                    url: URL.createObjectURL(f),
                  })),
                ],
              })
              e.target.value = ""
            }}
          />
        </div>
      </div>
      <div className={row}>
        <label htmlFor={`${id}-desc`} className={lbl}>
          {labels.description}
        </label>
        <Textarea
          id={`${id}-desc`}
          rows={4}
          value={event.description ?? ""}
          onChange={(e) => set({ description: e.target.value || undefined })}
        />
      </div>
      <div className="flex items-center gap-2 border-t pt-3">
        {onDelete ? (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive"
            onClick={() => onDelete(event)}
          >
            <Trash2Icon /> {labels.delete}
          </Button>
        ) : null}
        <span className="flex-1" />
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {labels.cancel}
          </Button>
        ) : null}
        <Button type="submit">{labels.save}</Button>
      </div>
    </form>
  )
}
