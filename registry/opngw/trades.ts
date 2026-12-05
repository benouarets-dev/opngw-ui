// Shared model and helpers of the trades items (job board, dispatch board, time tracker, material
// list, site documentation, measurement sheet, work report, customer site card). Times are wall
// clock strings in the business's time zone ("2026-12-08T07:30"); the math treats them as UTC so
// the server and every browser compute the same positions and totals. Money is in integer cents.
import * as React from "react"

/* ------------------------------------------------------------------------------------------------
 * Jobs
 * ---------------------------------------------------------------------------------------------- */

/**
 * The pipeline of a job (Auftrag): inquiry (Anfrage), site visit (Besichtigung), quote (Angebot),
 * ordered (Beauftragt), in progress (In Arbeit), acceptance (Abnahme), invoiced (Abgerechnet).
 */
export type JobStatus =
  | "inquiry"
  | "visit"
  | "quote"
  | "ordered"
  | "in-progress"
  | "acceptance"
  | "invoiced"

/** The statuses in pipeline order. */
export const JOB_STATUSES: JobStatus[] = [
  "inquiry",
  "visit",
  "quote",
  "ordered",
  "in-progress",
  "acceptance",
  "invoiced",
]

/** English names of the statuses; pass German ones (Anfrage, Besichtigung, …) through labels. */
export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  inquiry: "Inquiry",
  visit: "Site visit",
  quote: "Quote",
  ordered: "Ordered",
  "in-progress": "In progress",
  acceptance: "Acceptance",
  invoiced: "Invoiced",
}

export type JobPriority = "low" | "normal" | "high" | "urgent"

export const JOB_PRIORITIES: JobPriority[] = ["urgent", "high", "normal", "low"]

export const JOB_PRIORITY_LABELS: Record<JobPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
}

/** A postal address of a site or customer. */
export interface Address {
  street: string
  zip: string
  city: string
  country?: string
}

/** A team member or a vehicle that can be planned. */
export interface Resource {
  id: string
  name: string
  /** Gives the avatar its colour; vehicles may use their plate. */
  email?: string
  kind?: "person" | "vehicle"
  /** Shown under the name: trade, role or plate. */
  role?: string
  /** Planned hours per working day, 8 by default. */
  hoursPerDay?: number
}

/** A customer of the business. */
export interface Customer {
  id: string
  name: string
  number?: string
  contact?: string
  phone?: string
  email?: string
  address?: Address
}

/** A job (Auftrag) at one site. */
export interface Job {
  id: string
  /** The job number, e.g. `A-2026-0142`. */
  number: string
  title: string
  customer: Customer
  site: Address
  /** A trade key such as `electrical` or `plumbing`; named through `tradeLabels`. */
  trade: string
  status: JobStatus
  priority: JobPriority
  /** Ids of the assigned resources. */
  assignees: string[]
  /** First day (`YYYY-MM-DD`). */
  start?: string
  /** Due or last day (`YYYY-MM-DD`). */
  due?: string
  /** Budget and actual cost so far, in cents. */
  budget?: number
  actual?: number
  /** Planned and booked hours. */
  hoursPlanned?: number
  hoursActual?: number
}

/** Names of common trades; any other key is shown as it is. */
export const TRADE_LABELS: Record<string, string> = {
  electrical: "Electrical",
  plumbing: "Plumbing",
  heating: "Heating",
  roofing: "Roofing",
  painting: "Painting",
  carpentry: "Carpentry",
}

/** A chart colour (1–5) per trade, so the same trade has the same colour everywhere. */
export function tradeColor(trade: string): string {
  const known = Object.keys(TRADE_LABELS).indexOf(trade)
  let n = known
  if (n < 0) {
    n = 0
    for (const c of trade) n = (n * 31 + c.charCodeAt(0)) | 0
  }
  return `var(--chart-${(Math.abs(n) % 5) + 1})`
}

/** The tone of a status, as a token class pair (text and background). */
export const STATUS_TONES: Record<JobStatus, string> = {
  inquiry: "bg-muted text-muted-foreground",
  visit: "bg-info/10 text-info",
  quote: "bg-info/10 text-info",
  ordered: "bg-primary/10 text-primary",
  "in-progress": "bg-warning/10 text-warning",
  acceptance: "bg-warning/10 text-warning",
  invoiced: "bg-success/10 text-success",
}

/** A dot colour per status. */
export const STATUS_DOTS: Record<JobStatus, string> = {
  inquiry: "bg-muted-foreground/50",
  visit: "bg-info",
  quote: "bg-info",
  ordered: "bg-primary",
  "in-progress": "bg-warning",
  acceptance: "bg-warning",
  invoiced: "bg-success",
}

export const PRIORITY_TONES: Record<JobPriority, string> = {
  low: "text-muted-foreground",
  normal: "text-foreground",
  high: "text-warning",
  urgent: "text-destructive",
}

/* ------------------------------------------------------------------------------------------------
 * Formatting
 * ---------------------------------------------------------------------------------------------- */

/** Fills `{name}` placeholders. */
export function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}

/** Plain spaces instead of the narrow ones some ICU versions emit, so server and browser agree. */
export function plain(text: string): string {
  return text.replace(/[  ]/g, " ")
}

/** Formats cents in `currency`. */
export function money(cents: number, locale = "en-US", currency = "EUR") {
  return plain(
    new Intl.NumberFormat(locale ?? "en-US", {
      style: "currency",
      currency,
    }).format(cents / 100)
  )
}

/** Formats a number with up to `digits` decimals. */
export function num(value: number, locale = "en-US", digits = 2) {
  return new Intl.NumberFormat(locale ?? "en-US", {
    maximumFractionDigits: digits,
  }).format(value)
}

/** Minutes as `7:45 h`; negative values keep their sign. */
export function hours(minutes: number) {
  const sign = minutes < 0 ? "−" : ""
  const m = Math.round(Math.abs(minutes))
  return `${sign}${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} h`
}

/** Seconds as `1:02:03`. */
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

/** One line: `Hauptstraße 4, 10115 Berlin`. */
export function formatAddress(address: Address) {
  return `${address.street}, ${address.zip} ${address.city}`
}

/** A search link on OpenStreetMap for an address; no map library involved. */
export function osmUrl(address: Address) {
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    [address.street, address.zip, address.city, address.country]
      .filter(Boolean)
      .join(", ")
  )}`
}

/** A day (`YYYY-MM-DD`) or wall clock time, formatted as a date in UTC (wall clock math). */
export function formatDay(
  day: string,
  locale = "en-US",
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }
) {
  return plain(
    new Intl.DateTimeFormat(locale ?? "en-US", {
      ...options,
      timeZone: "UTC",
    }).format(parseWall(day.length > 10 ? day : `${day}T00:00`))
  )
}

/** `HH:mm` of a wall clock time. */
export function formatTime(wall: string) {
  return wall.slice(11, 16)
}

/* ------------------------------------------------------------------------------------------------
 * Wall clock math
 * ---------------------------------------------------------------------------------------------- */

/** Parses a wall clock string as UTC. */
export function parseWall(wall: string): Date {
  return new Date(`${wall.length === 10 ? `${wall}T00:00` : wall}Z`)
}

/** Minutes since the epoch of a wall clock string. */
export function toMinutes(wall: string): number {
  return Math.floor(parseWall(wall).getTime() / 60000)
}

/** The wall clock string (`YYYY-MM-DDTHH:mm`) of minutes since the epoch. */
export function fromMinutes(minutes: number): string {
  return new Date(minutes * 60000).toISOString().slice(0, 16)
}

/** Adds days to a day (`YYYY-MM-DD`). */
export function addDays(day: string, days: number): string {
  const d = parseWall(day)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Day of the week, 0 = Monday. */
export function weekday(day: string): number {
  return (parseWall(day).getUTCDay() + 6) % 7
}

/** The Monday of the week of `day`. */
export function startOfWeek(day: string): string {
  return addDays(day, -weekday(day))
}

/** The wall clock time now in `timeZone` (with seconds: `YYYY-MM-DDTHH:mm:ss`). */
export function wallNow(timeZone = "Europe/Berlin", at = Date.now()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(at)
      .map((p) => [p.type, p.value])
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`
}

/* ------------------------------------------------------------------------------------------------
 * The ticking clock (useSyncExternalStore, no effects)
 * ---------------------------------------------------------------------------------------------- */

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribeTick(listener: () => void) {
  listeners.add(listener)
  timer ??= setInterval(() => listeners.forEach((l) => l()), 1000)
  return () => {
    listeners.delete(listener)
    if (!listeners.size && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}

/**
 * The current second (epoch seconds) that re-renders every second while mounted; `null` on the
 * server and during hydration, so the markup matches. Pass `enabled: false` to stop ticking.
 */
export function useNowSeconds(enabled = true): number | null {
  return React.useSyncExternalStore(
    enabled ? subscribeTick : subscribeNever,
    () => Math.floor(Date.now() / 1000),
    () => null
  )
}

const subscribeNever = () => () => {}

/* ------------------------------------------------------------------------------------------------
 * State that follows a prop
 * ---------------------------------------------------------------------------------------------- */

/**
 * Local state seeded from `value` that starts over when the prop changes identity (the
 * "adjust state while rendering" pattern, no effects).
 */
export function usePropState<T>(value: T) {
  const [state, setState] = React.useState(value)
  const [prev, setPrev] = React.useState(value)
  if (prev !== value) {
    setPrev(value)
    setState(value)
  }
  return [state, setState] as const
}

/* ------------------------------------------------------------------------------------------------
 * Formulas (Aufmaß)
 * ---------------------------------------------------------------------------------------------- */

/** The result of a formula: the value, or the error message key and position. */
export type FormulaResult =
  | { ok: true; value: number }
  | { ok: false; error: "empty" | "syntax" | "division"; at: number }

/**
 * Evaluates an arithmetic formula such as `2,5*3,1-0,9*2,1`: numbers with a decimal comma or
 * point (`decimal`, by default both are accepted when the other is not a group separator), `+ - *
 * / ×  ÷ x`, parentheses and unary minus. No `eval`.
 */
export function evaluateFormula(
  text: string,
  decimal: "," | "." | "auto" = "auto"
): FormulaResult {
  const src = text.replace(/\s+/g, "")
  if (!src) return { ok: false, error: "empty", at: 0 }
  let i = 0
  const fail = (error: "syntax" | "division" = "syntax"): FormulaResult => ({
    ok: false,
    error,
    at: i,
  })
  class Fail extends Error {
    constructor(public result: FormulaResult) {
      super(result.ok ? "" : result.error)
    }
  }
  const peek = () => src[i]
  function number(): number {
    const start = i
    while (i < src.length && /[0-9.,]/.test(src[i]!)) i++
    let raw = src.slice(start, i)
    if (!raw) throw new Fail(fail())
    if (decimal === ",") raw = raw.replace(/\./g, "").replace(",", ".")
    else if (decimal === ".") raw = raw.replace(/,/g, "")
    else raw = raw.replace(",", ".")
    if (!/^(\d+\.?\d*|\.\d+)$/.test(raw)) {
      i = start
      throw new Fail(fail())
    }
    return Number(raw)
  }
  function factor(): number {
    const c = peek()
    if (c === "-" || c === "−") {
      i++
      return -factor()
    }
    if (c === "+") {
      i++
      return factor()
    }
    if (c === "(") {
      i++
      const value = expression()
      if (peek() !== ")") throw new Fail(fail())
      i++
      return value
    }
    return number()
  }
  function term(): number {
    let value = factor()
    for (;;) {
      const c = peek()
      if (c === "*" || c === "×" || c === "x" || c === "X" || c === "·") {
        i++
        value *= factor()
      } else if (c === "/" || c === "÷" || c === ":") {
        i++
        const divisor = factor()
        if (divisor === 0) throw new Fail(fail("division"))
        value /= divisor
      } else return value
    }
  }
  function expression(): number {
    let value = term()
    for (;;) {
      const c = peek()
      if (c === "+") {
        i++
        value += term()
      } else if (c === "-" || c === "−") {
        i++
        value -= term()
      } else return value
    }
  }
  try {
    const value = expression()
    if (i < src.length) return fail()
    return { ok: true, value: Math.round(value * 10000) / 10000 }
  } catch (error) {
    if (error instanceof Fail) return error.result
    throw error
  }
}

/* ------------------------------------------------------------------------------------------------
 * Line items (the quote builder's format)
 * ---------------------------------------------------------------------------------------------- */

/**
 * A priced position in the quote builder's line items format (`ArticleLine` of
 * `@opngw/line-items-editor`): money in cents, quantity with up to four decimals.
 */
export interface TradesLineItem {
  id: string
  kind: "item"
  articleId?: string
  description: string
  quantity: number
  unit: string
  unitPrice: number
  discount: number
  vatRate: number
}

let seq = 0

/** A unique id for new rows. */
export function uid(prefix = "id"): string {
  seq += 1
  return `${prefix}-${Date.now().toString(36)}-${seq.toString(36)}`
}
