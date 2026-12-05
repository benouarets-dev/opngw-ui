// Shared types and helpers of the groupware items (calendar-planner, event-editor, free-busy,
// contacts-list, contact-detail, task-list): calendar events with a small RRULE expander,
// time-zone conversion on Intl, vCard 4 contacts and VTODO tasks. No React components here.

/* ------------------------------------------------------------------------------------------
 * Dates
 * ---------------------------------------------------------------------------------------- */

export const DAY = 86_400_000

export function startOfDay(date: Date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}
export function addDays(date: Date, days: number) {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d
}
export function addMonths(date: Date, months: number) {
  const d = new Date(date)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  d.setDate(Math.min(day, daysInMonth(d.getFullYear(), d.getMonth())))
  return d
}
export function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}
/** The first day of the week containing `date` (`weekStartsOn`: 0 Sunday, 1 Monday). */
export function startOfWeek(date: Date, weekStartsOn = 1) {
  const d = startOfDay(date)
  d.setDate(d.getDate() - ((d.getDay() - weekStartsOn + 7) % 7))
  return d
}
export function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString()
}
/** `YYYY-MM-DD` in local time. */
export function dateKey(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
/** `YYYY-MM-DDTHH:mm` in local time, for `datetime-local` inputs. */
export function localInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${dateKey(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** The UTC offset of a time zone at an instant, in minutes (Berlin in winter: 60). */
export function timeZoneOffset(at: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at)
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0)
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  )
  return Math.round((asUtc - at.getTime()) / 60_000)
}

/** A wall-clock time (`YYYY-MM-DDTHH:mm`) in a time zone as an instant. */
export function zonedToDate(wall: string, timeZone: string) {
  const [d, t = "00:00"] = wall.split("T")
  const [y, m, day] = d.split("-").map(Number)
  const [h, min] = t.split(":").map(Number)
  const guess = Date.UTC(y, m - 1, day, h, min)
  let offset = timeZoneOffset(new Date(guess), timeZone)
  offset = timeZoneOffset(new Date(guess - offset * 60_000), timeZone)
  return new Date(guess - offset * 60_000)
}

/** An instant as wall-clock time (`YYYY-MM-DDTHH:mm`) in a time zone. */
export function dateToZoned(date: Date, timeZone: string) {
  return localInputValue(
    new Date(
      date.getTime() +
        (timeZoneOffset(date, timeZone) + date.getTimezoneOffset()) * 60_000
    )
  )
}

/* ------------------------------------------------------------------------------------------
 * Calendars and events
 * ---------------------------------------------------------------------------------------- */

/** A calendar (CalDAV collection). */
export interface GwCalendar {
  id: string
  name: string
  /** Any CSS colour; defaults to `--chart-N` by position. */
  color?: string
  /** Shown in the views. */
  visible?: boolean
  readOnly?: boolean
  /** Owner, for shared calendars. */
  owner?: string
}

export type GwRsvp = "needs-action" | "accepted" | "tentative" | "declined"

export interface GwAttendee {
  name?: string
  email: string
  rsvp?: GwRsvp
  /** `REQ-PARTICIPANT` by default. */
  role?: "required" | "optional" | "chair"
}

export interface GwReminder {
  /** Minutes before the start. */
  minutes: number
  method?: "display" | "email"
}

/** A calendar event (VEVENT). Dates are ISO instants. */
export interface GwEvent {
  id: string
  calendarId: string
  title: string
  start: string
  end: string
  allDay?: boolean
  /** The IANA zone the times were entered in. */
  timeZone?: string
  location?: string
  description?: string
  /** A video-call link. */
  videoUrl?: string
  /** `FREQ=WEEKLY;BYDAY=MO,WE;COUNT=10` (RFC 5545, the subset of `expandEvent`). */
  rrule?: string
  /** Start instants (ISO) of skipped occurrences (EXDATE). */
  exdates?: string[]
  reminders?: GwReminder[]
  /** TRANSP and busy status. */
  availability?: "busy" | "free" | "tentative" | "away"
  organizer?: GwAttendee
  attendees?: GwAttendee[]
  attachments?: { name: string; url?: string; size?: number }[]
  /** The iMIP message it came from. */
  sourceMessageId?: string
}

/** One concrete occurrence of a (possibly recurring) event. */
export interface GwOccurrence {
  /** `eventId` or `eventId@start` for recurrences. */
  key: string
  event: GwEvent
  start: Date
  end: Date
}

export type RRuleFreq = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY"
export const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] as const
export type Weekday = (typeof WEEKDAYS)[number]

/** A parsed RRULE (the cases the editor builds). */
export interface RRule {
  freq: RRuleFreq
  interval: number
  /** Weekdays, with an ordinal for MONTHLY (`2TU`, `-1FR`). */
  byDay?: { day: Weekday; nth?: number }[]
  byMonthDay?: number[]
  byMonth?: number[]
  count?: number
  /** ISO instant, inclusive. */
  until?: string
}

export function parseRRule(text: string): RRule | undefined {
  const parts = Object.fromEntries(
    text
      .replace(/^RRULE:/i, "")
      .split(";")
      .map((p) => p.split("=") as [string, string])
      .map(([k, v]) => [k.toUpperCase(), v ?? ""])
  )
  const freq = parts.FREQ as RRuleFreq
  if (!["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].includes(freq)) return undefined
  const rule: RRule = {
    freq,
    interval: Math.max(1, Number(parts.INTERVAL) || 1),
  }
  if (parts.BYDAY) {
    rule.byDay = parts.BYDAY.split(",").flatMap((d: string) => {
      const m = /^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/i.exec(d.trim())
      return m
        ? [
            {
              day: m[2].toUpperCase() as Weekday,
              nth: m[1] ? Number(m[1]) : undefined,
            },
          ]
        : []
    })
  }
  if (parts.BYMONTHDAY)
    rule.byMonthDay = parts.BYMONTHDAY.split(",").map(Number)
  if (parts.BYMONTH) rule.byMonth = parts.BYMONTH.split(",").map(Number)
  if (parts.COUNT) rule.count = Number(parts.COUNT)
  if (parts.UNTIL) {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(
      parts.UNTIL
    )
    if (m) {
      rule.until = m[7]
        ? new Date(
            Date.UTC(
              +m[1],
              +m[2] - 1,
              +m[3],
              +(m[4] ?? 23),
              +(m[5] ?? 59),
              +(m[6] ?? 59)
            )
          ).toISOString()
        : new Date(
            +m[1],
            +m[2] - 1,
            +m[3],
            +(m[4] ?? 23),
            +(m[5] ?? 59),
            +(m[6] ?? 59)
          ).toISOString()
    }
  }
  return rule
}

export function stringifyRRule(rule: RRule) {
  const parts = [`FREQ=${rule.freq}`]
  if (rule.interval > 1) parts.push(`INTERVAL=${rule.interval}`)
  if (rule.byDay?.length)
    parts.push(
      `BYDAY=${rule.byDay.map((d) => `${d.nth ?? ""}${d.day}`).join(",")}`
    )
  if (rule.byMonthDay?.length)
    parts.push(`BYMONTHDAY=${rule.byMonthDay.join(",")}`)
  if (rule.byMonth?.length) parts.push(`BYMONTH=${rule.byMonth.join(",")}`)
  if (rule.count) parts.push(`COUNT=${rule.count}`)
  else if (rule.until)
    parts.push(
      `UNTIL=${rule.until.replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`
    )
  return parts.join(";")
}

/** The nth (1-based; negative from the end) weekday of a month, or undefined. */
function nthWeekday(year: number, month: number, day: number, nth: number) {
  if (nth > 0) {
    const first = new Date(year, month, 1).getDay()
    const date = 1 + ((day - first + 7) % 7) + (nth - 1) * 7
    return date <= daysInMonth(year, month) ? date : undefined
  }
  const lastDate = daysInMonth(year, month)
  const last = new Date(year, month, lastDate).getDay()
  const date = lastDate - ((last - day + 7) % 7) + (nth + 1) * 7
  return date >= 1 ? date : undefined
}

/**
 * Expands an RRULE from `start` into occurrence starts that overlap `[from, to)`. Covers DAILY,
 * WEEKLY (BYDAY), MONTHLY (BYMONTHDAY or BYDAY with an ordinal like `2TU`/`-1FR`), YEARLY
 * (BYMONTH/BYMONTHDAY), INTERVAL, COUNT and UNTIL; EXDATEs are removed after counting, as RFC
 * 5545 says. Local time of day is kept across DST changes.
 */
export function expandRRule(
  rule: RRule,
  start: Date,
  from: Date,
  to: Date,
  { duration = 0, exdates = [] }: { duration?: number; exdates?: string[] } = {}
): Date[] {
  const out: Date[] = []
  const skip = new Set(exdates.map((d) => new Date(d).getTime()))
  const until = rule.until ? new Date(rule.until).getTime() : Infinity
  const h = start.getHours()
  const m = start.getMinutes()
  let count = 0
  const at = (y: number, mo: number, d: number) => new Date(y, mo, d, h, m)
  const emit = (date: Date) => {
    if (date < start) return true
    if (date.getTime() > until) return false
    if (rule.count && count >= rule.count) return false
    count++
    const t = date.getTime()
    if (
      t + Math.max(duration, 1) > from.getTime() &&
      t < to.getTime() &&
      !skip.has(t)
    )
      out.push(date)
    return t < to.getTime()
  }
  for (let period = 0; period < 5000; period++) {
    let candidates: Date[] = []
    if (rule.freq === "DAILY") {
      const d = addDays(start, period * rule.interval)
      candidates = [at(d.getFullYear(), d.getMonth(), d.getDate())]
    } else if (rule.freq === "WEEKLY") {
      const week = addDays(startOfWeek(start, 1), period * rule.interval * 7)
      const days = rule.byDay?.length
        ? rule.byDay.map((b) => WEEKDAYS.indexOf(b.day))
        : [start.getDay()]
      candidates = days
        .map((wd) => addDays(week, (wd - 1 + 7) % 7))
        .sort((a, b) => a.getTime() - b.getTime())
        .map((d) => at(d.getFullYear(), d.getMonth(), d.getDate()))
    } else if (rule.freq === "MONTHLY") {
      const base = new Date(
        start.getFullYear(),
        start.getMonth() + period * rule.interval,
        1
      )
      const y = base.getFullYear()
      const mo = base.getMonth()
      const dates = rule.byDay?.length
        ? rule.byDay.map((b) =>
            nthWeekday(y, mo, WEEKDAYS.indexOf(b.day), b.nth ?? 1)
          )
        : (rule.byMonthDay ?? [start.getDate()]).map((d) =>
            d > 0
              ? d <= daysInMonth(y, mo)
                ? d
                : undefined
              : daysInMonth(y, mo) + d + 1
          )
      candidates = dates
        .filter((d): d is number => d !== undefined)
        .sort((a, b) => a - b)
        .map((d) => at(y, mo, d))
    } else {
      const y = start.getFullYear() + period * rule.interval
      const months = rule.byMonth?.length
        ? rule.byMonth.map((x) => x - 1)
        : [start.getMonth()]
      const days = rule.byMonthDay ?? [start.getDate()]
      candidates = months.flatMap((mo) =>
        days.filter((d) => d <= daysInMonth(y, mo)).map((d) => at(y, mo, d))
      )
    }
    for (const c of candidates) if (!emit(c)) return out
  }
  return out
}

/** Every occurrence of the events in `[from, to)`, sorted by start. */
export function expandEvents(
  events: GwEvent[],
  from: Date,
  to: Date
): GwOccurrence[] {
  const out: GwOccurrence[] = []
  for (const event of events) {
    const start = new Date(event.start)
    const end = new Date(event.end)
    const duration = end.getTime() - start.getTime()
    const rule = event.rrule ? parseRRule(event.rrule) : undefined
    if (!rule) {
      if (end > from && start < to)
        out.push({ key: event.id, event, start, end })
      continue
    }
    for (const s of expandRRule(rule, start, from, to, {
      duration,
      exdates: event.exdates,
    }))
      out.push({
        key: `${event.id}@${s.toISOString()}`,
        event,
        start: s,
        end: new Date(s.getTime() + duration),
      })
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime())
}

/** The texts `describeRRule` uses. */
export interface RRuleLabels {
  daily: string
  everyNDays: string
  weekly: string
  everyNWeeks: string
  monthly: string
  everyNMonths: string
  yearly: string
  everyNYears: string
  onDays: string
  onDay: string
  onNth: string
  count: string
  until: string
  ordinals: Record<string, string>
}

export const RRULE_LABELS: RRuleLabels = {
  daily: "Daily",
  everyNDays: "Every {n} days",
  weekly: "Weekly",
  everyNWeeks: "Every {n} weeks",
  monthly: "Monthly",
  everyNMonths: "Every {n} months",
  yearly: "Yearly",
  everyNYears: "Every {n} years",
  onDays: "on {days}",
  onDay: "on day {day}",
  onNth: "on the {nth} {day}",
  count: "{n} times",
  until: "until {date}",
  ordinals: {
    "1": "first",
    "2": "second",
    "3": "third",
    "4": "fourth",
    "-1": "last",
  },
}

/** "Weekly on Mon, Wed, 10 times" for an RRULE. */
export function describeRRule(
  text: string,
  {
    locale,
    labels = RRULE_LABELS,
  }: { locale?: string; labels?: RRuleLabels } = {}
) {
  const rule = parseRRule(text)
  if (!rule) return text
  const fill = (s: string, v: Record<string, string | number>) =>
    s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""))
  const dayName = (d: Weekday) =>
    new Intl.DateTimeFormat(locale ?? "en-US", { weekday: "short" }).format(
      new Date(2026, 0, 4 + WEEKDAYS.indexOf(d))
    )
  const n = rule.interval
  const head = {
    DAILY: n > 1 ? fill(labels.everyNDays, { n }) : labels.daily,
    WEEKLY: n > 1 ? fill(labels.everyNWeeks, { n }) : labels.weekly,
    MONTHLY: n > 1 ? fill(labels.everyNMonths, { n }) : labels.monthly,
    YEARLY: n > 1 ? fill(labels.everyNYears, { n }) : labels.yearly,
  }[rule.freq]
  const parts = [head]
  if (rule.byDay?.length && rule.freq === "MONTHLY")
    parts.push(
      fill(labels.onNth, {
        nth:
          labels.ordinals[String(rule.byDay[0].nth ?? 1)] ??
          String(rule.byDay[0].nth),
        day: dayName(rule.byDay[0].day),
      })
    )
  else if (rule.byDay?.length)
    parts.push(
      fill(labels.onDays, {
        days: rule.byDay.map((d) => dayName(d.day)).join(", "),
      })
    )
  else if (rule.byMonthDay?.length && rule.freq === "MONTHLY")
    parts.push(fill(labels.onDay, { day: rule.byMonthDay.join(", ") }))
  let text2 = parts.join(" ")
  if (rule.count) text2 += `, ${fill(labels.count, { n: rule.count })}`
  else if (rule.until)
    text2 += `, ${fill(labels.until, {
      date: new Intl.DateTimeFormat(locale ?? "en-US", {
        dateStyle: "medium",
      }).format(new Date(rule.until)),
    })}`
  return text2
}

/* ------------------------------------------------------------------------------------------
 * Contacts (vCard 4)
 * ---------------------------------------------------------------------------------------- */

/** An address book (CardDAV collection). */
export interface GwAddressBook {
  id: string
  name: string
  color?: string
  /** Shared with or by others. */
  shared?: boolean
  owner?: string
  readOnly?: boolean
}

export interface GwTyped {
  /** `work`, `home`, `mobile`, `other`, … */
  type: string
  value: string
  pref?: boolean
}

export interface GwPostalAddress {
  type: string
  street?: string
  locality?: string
  region?: string
  postcode?: string
  country?: string
}

/** A contact or a group (vCard 4 KIND:group with MEMBERs). */
export interface GwContact {
  id: string
  bookId: string
  kind?: "individual" | "group"
  /** N: prefix, given, additional, family, suffix. */
  name: {
    prefix?: string
    given?: string
    additional?: string
    family?: string
    suffix?: string
  }
  /** FN; derived from `name` when missing. */
  fullName?: string
  nickname?: string
  /** A URL or data: URI. */
  photo?: string
  org?: string
  title?: string
  emails?: GwTyped[]
  phones?: GwTyped[]
  addresses?: GwPostalAddress[]
  urls?: GwTyped[]
  /** `YYYY-MM-DD` or `--MM-DD`. */
  birthday?: string
  anniversary?: string
  notes?: string
  /** Group contact ids it belongs to (CATEGORIES-like). */
  groups?: string[]
  /** Member contact ids, for groups. */
  members?: string[]
  custom?: { label: string; value: string }[]
  starred?: boolean
}

export function contactName(c: GwContact) {
  if (c.fullName?.trim()) return c.fullName.trim()
  const n = [
    c.name.prefix,
    c.name.given,
    c.name.additional,
    c.name.family,
    c.name.suffix,
  ]
    .filter(Boolean)
    .join(" ")
  return n || c.org || c.emails?.[0]?.value || ""
}

/** The letter a contact sorts under (`#` for non-letters). */
export function contactSortKey(c: GwContact) {
  return (c.name.family || c.name.given || contactName(c)).trim()
}
export function contactLetter(c: GwContact) {
  const l = contactSortKey(c).charAt(0).toLocaleUpperCase()
  return /\p{L}/u.test(l) ? l.normalize("NFD").charAt(0) : "#"
}

const esc = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/([,;])/g, "\\$1")
const unesc = (s: string) =>
  s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1")

/** A contact as a vCard 4.0 text. */
export function toVCard(c: GwContact) {
  const lines = ["BEGIN:VCARD", "VERSION:4.0", `UID:${c.id}`]
  if (c.kind === "group") lines.push("KIND:group")
  lines.push(`FN:${esc(contactName(c))}`)
  const n = c.name
  lines.push(
    `N:${[n.family, n.given, n.additional, n.prefix, n.suffix].map((x) => esc(x ?? "")).join(";")}`
  )
  if (c.nickname) lines.push(`NICKNAME:${esc(c.nickname)}`)
  if (c.photo) lines.push(`PHOTO:${c.photo}`)
  if (c.org) lines.push(`ORG:${esc(c.org)}`)
  if (c.title) lines.push(`TITLE:${esc(c.title)}`)
  const typed = (prop: string, list?: GwTyped[], prefix = "") =>
    list?.forEach((x) =>
      lines.push(
        `${prop};TYPE=${x.type}${x.pref ? ";PREF=1" : ""}:${prefix}${esc(x.value)}`
      )
    )
  typed("EMAIL", c.emails)
  typed("TEL", c.phones)
  typed("URL", c.urls)
  c.addresses?.forEach((a) =>
    lines.push(
      `ADR;TYPE=${a.type}:;;${[
        a.street,
        a.locality,
        a.region,
        a.postcode,
        a.country,
      ]
        .map((x) => esc(x ?? ""))
        .join(";")}`
    )
  )
  if (c.birthday)
    lines.push(`BDAY:${c.birthday.replace(/-/g, "").replace(/^(\d{4})/, "$1")}`)
  if (c.anniversary)
    lines.push(`ANNIVERSARY:${c.anniversary.replace(/-/g, "")}`)
  if (c.notes) lines.push(`NOTE:${esc(c.notes)}`)
  c.members?.forEach((m) => lines.push(`MEMBER:urn:uuid:${m}`))
  c.custom?.forEach((x) =>
    lines.push(`X-CUSTOM;LABEL=${esc(x.label)}:${esc(x.value)}`)
  )
  lines.push("END:VCARD")
  return lines.join("\r\n")
}

/** Parses one or more vCards (3.0 or 4.0; common properties) into contacts of `bookId`. */
export function parseVCards(text: string, bookId: string): GwContact[] {
  const unfolded = text.replace(/\r?\n[ \t]/g, "")
  const cards = unfolded.split(/BEGIN:VCARD/i).slice(1)
  return cards.map((card, index) => {
    const c: GwContact = {
      id: `vc-${index}-${Date.now().toString(36)}`,
      bookId,
      name: {},
    }
    for (const raw of card.split(/\r?\n/)) {
      const colon = raw.indexOf(":")
      if (colon < 0) continue
      const [prop, ...params] = raw.slice(0, colon).split(";")
      const value = raw.slice(colon + 1)
      const key = prop.replace(/^item\d+\./i, "").toUpperCase()
      const type =
        params
          .find((p) => /^TYPE=/i.test(p))
          ?.slice(5)
          .split(",")[0]
          .toLowerCase() ?? "other"
      const pref = params.some((p) => /PREF/i.test(p))
      switch (key) {
        case "UID":
          c.id = value
          break
        case "KIND":
          c.kind = value.toLowerCase() === "group" ? "group" : "individual"
          break
        case "FN":
          c.fullName = unesc(value)
          break
        case "N": {
          const [family, given, additional, prefix, suffix] = value
            .split(/(?<!\\);/)
            .map(unesc)
          c.name = { family, given, additional, prefix, suffix }
          break
        }
        case "NICKNAME":
          c.nickname = unesc(value)
          break
        case "PHOTO":
          c.photo = value
          break
        case "ORG":
          c.org = unesc(value.split(/(?<!\\);/)[0])
          break
        case "TITLE":
          c.title = unesc(value)
          break
        case "EMAIL":
          ;(c.emails ??= []).push({ type, value: unesc(value), pref })
          break
        case "TEL":
          ;(c.phones ??= []).push({
            type,
            value: unesc(value).replace(/^tel:/, ""),
            pref,
          })
          break
        case "URL":
          ;(c.urls ??= []).push({ type, value: unesc(value) })
          break
        case "ADR": {
          const [, , street, locality, region, postcode, country] = value
            .split(/(?<!\\);/)
            .map(unesc)
          ;(c.addresses ??= []).push({
            type,
            street,
            locality,
            region,
            postcode,
            country,
          })
          break
        }
        case "BDAY":
          c.birthday = value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")
          break
        case "ANNIVERSARY":
          c.anniversary = value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3")
          break
        case "NOTE":
          c.notes = unesc(value)
          break
        case "MEMBER":
          ;(c.members ??= []).push(value.replace(/^urn:uuid:/, ""))
          break
      }
    }
    return c
  })
}

/** Groups of contacts that look like the same person (same e-mail, phone or full name). */
export function findDuplicateContacts(contacts: GwContact[]): GwContact[][] {
  const parent = new Map<string, string>()
  const find = (id: string): string => {
    const p = parent.get(id) ?? id
    if (p === id) return id
    const root = find(p)
    parent.set(id, root)
    return root
  }
  const seen = new Map<string, string>()
  for (const c of contacts) {
    if (c.kind === "group") continue
    const keys = [
      ...(c.emails ?? []).map((e) => `e:${e.value.toLowerCase()}`),
      ...(c.phones ?? []).map((p) => `p:${p.value.replace(/\D/g, "")}`),
      `n:${contactName(c).toLowerCase()}`,
    ]
    for (const k of keys) {
      const other = seen.get(k)
      if (other) parent.set(find(c.id), find(other))
      else seen.set(k, c.id)
    }
  }
  const groups = new Map<string, GwContact[]>()
  for (const c of contacts) {
    if (c.kind === "group") continue
    const root = find(c.id)
    groups.set(root, [...(groups.get(root) ?? []), c])
  }
  return [...groups.values()].filter((g) => g.length > 1)
}

/** Merges duplicates into the first: fields it lacks are filled, lists are unioned. */
export function mergeContacts(list: GwContact[]): GwContact {
  const [first, ...rest] = list
  const union = <T extends { value: string }>(
    key: (x: T) => string,
    all: (T[] | undefined)[]
  ) => {
    const out: T[] = []
    for (const xs of all)
      for (const x of xs ?? [])
        if (!out.some((y) => key(y) === key(x))) out.push(x)
    return out.length ? out : undefined
  }
  return {
    ...Object.assign({}, ...[...rest].reverse(), first),
    name: {
      ...Object.assign({}, ...rest.map((r) => r.name).reverse()),
      ...first.name,
    },
    emails: union(
      (x) => x.value.toLowerCase(),
      list.map((c) => c.emails)
    ),
    phones: union(
      (x) => x.value.replace(/\D/g, ""),
      list.map((c) => c.phones)
    ),
    urls: union(
      (x) => x.value,
      list.map((c) => c.urls)
    ),
    addresses: list
      .flatMap((c) => c.addresses ?? [])
      .filter(
        (a, i, all) =>
          all.findIndex(
            (b) => b.street === a.street && b.locality === a.locality
          ) === i
      ),
    groups: [...new Set(list.flatMap((c) => c.groups ?? []))],
    custom: list.flatMap((c) => c.custom ?? []),
    notes:
      list
        .map((c) => c.notes)
        .filter(Boolean)
        .join("\n\n") || undefined,
  }
}

/* ------------------------------------------------------------------------------------------
 * Tasks (VTODO)
 * ---------------------------------------------------------------------------------------- */

export interface GwTaskList {
  id: string
  name: string
  color?: string
}

/** A task. `priority` follows iCalendar: 1 high, 5 medium, 9 low, 0 none. */
export interface GwTask {
  id: string
  listId: string
  title: string
  notes?: string
  /** `YYYY-MM-DD` or an ISO instant. */
  due?: string
  priority?: number
  /** ISO instant it was completed. */
  completed?: string
  /** The parent task, for subtasks. */
  parentId?: string
}

/** A colour for an item by position: its own or `--chart-N`. */
export function itemColor(item: { color?: string } | undefined, index: number) {
  return item?.color ?? `var(--chart-${(index % 5) + 1})`
}
