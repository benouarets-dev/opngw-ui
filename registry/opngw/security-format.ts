// Shared helpers of the security items: the domain types of alerts and decisions, validation of
// IPs, ranges, AS numbers and countries, durations, a ticking clock for countdowns and the reduced
// motion preference. No fetching; the clock and media stores are read with useSyncExternalStore.
import * as React from "react"

import type { Tone } from "@/components/opngw/status-badge"

/* -------------------------------------------------------------------------------------------------
 * Domain types
 * -----------------------------------------------------------------------------------------------*/

/** How bad an alert or rule hit is. */
export type SecuritySeverity = "critical" | "high" | "medium" | "low" | "info"

/** The status tone of each severity (always shown with an icon and a label). */
export const SEVERITY_TONE: Record<SecuritySeverity, Tone> = {
  critical: "danger",
  high: "danger",
  medium: "warning",
  low: "info",
  info: "neutral",
}

/** The remediation a decision applies. */
export type DecisionType = "ban" | "captcha" | "throttle"

/** What a decision matches: one address, a CIDR range, a country or an autonomous system. */
export type DecisionScope = "ip" | "range" | "country" | "as"

/**
 * Where a decision comes from: the local engine (a scenario fired), the community blocklist
 * (CAPI), a subscribed or custom list (`list` names it) or a person (`manual`).
 */
export type DecisionOrigin = "local" | "capi" | "list" | "manual"

/** An active remediation decision. Times are epoch milliseconds. */
export interface SecurityDecision {
  id: string
  type: DecisionType
  scope: DecisionScope
  /** The address, CIDR range, country code (ISO 3166-1 alpha-2) or AS number ("AS64496"). */
  value: string
  origin: DecisionOrigin
  /** The list name of `origin: "list"`. */
  list?: string
  /** The scenario that led to it, or the reason of a manual decision. */
  scenario: string
  createdAt: number
  expiresAt: number
  /** The alert the decision was taken for. */
  alertId?: string
  /** Who created a manual decision. */
  author?: string
}

/** The source of an alert: an address or a range with its location and network. */
export interface SecuritySource {
  ip?: string
  range?: string
  /** ISO 3166-1 alpha-2. */
  country?: string
  asNumber?: number
  asName?: string
}

/** The lifecycle of an alert. */
export type AlertStatus = "open" | "remediated" | "allowlisted" | "dismissed"

export const ALERT_STATUS_TONE: Record<AlertStatus, Tone> = {
  open: "danger",
  remediated: "success",
  allowlisted: "info",
  dismissed: "neutral",
}

/** An alert: a scenario fired for a source. */
export interface SecurityAlert {
  id: string
  /** Scenario name, e.g. `crowdsecurity/http-probing`. */
  scenario: string
  severity: SecuritySeverity
  source: SecuritySource
  /** Events that made the scenario overflow. */
  events: number
  /** The machine (log processor) that raised it. */
  machine: string
  createdAt: number
  status: AlertStatus
  /** A one-line explanation. */
  message?: string
}

/* -------------------------------------------------------------------------------------------------
 * Labels
 * -----------------------------------------------------------------------------------------------*/

/** Fills `{key}` placeholders of a label. */
export function fillLabel(
  template: string,
  values: Record<string, string | number>
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in values ? String(values[key]) : `{${key}}`
  )
}

/* -------------------------------------------------------------------------------------------------
 * Addresses, ranges, AS numbers and countries
 * -----------------------------------------------------------------------------------------------*/

/** A dotted IPv4 address without leading zeros. */
export function isIPv4(value: string) {
  const parts = value.split(".")
  return (
    parts.length === 4 &&
    parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)
  )
}

/** An IPv6 address (with `::` compression and an optional embedded IPv4 tail). */
export function isIPv6(value: string) {
  if (!/^[0-9a-f:.]+$/i.test(value) || !value.includes(":")) return false
  const halves = value.split("::")
  if (halves.length > 2) return false
  const groups = (s: string) => (s === "" ? [] : s.split(":"))
  const head = groups(halves[0])
  const tail = halves.length === 2 ? groups(halves[1]) : []
  const all = [...head, ...tail]
  let count = all.length
  const last = all[all.length - 1]
  if (last?.includes(".")) {
    if (!isIPv4(last)) return false
    count += 1
    all.pop()
  }
  if (!all.every((g) => /^[0-9a-f]{1,4}$/i.test(g))) return false
  return halves.length === 2 ? count < 8 : count === 8
}

/** An IPv4 or IPv6 address. */
export const isIP = (value: string) => isIPv4(value) || isIPv6(value)

/** A CIDR range (`192.0.2.0/24`, `2001:db8::/32`). */
export function isCidr(value: string) {
  const [ip, bits, ...rest] = value.split("/")
  if (rest.length || bits === undefined || !/^\d{1,3}$/.test(bits)) return false
  const n = Number(bits)
  return (isIPv4(ip) && n <= 32) || (isIPv6(ip) && n <= 128)
}

/** Normalizes "as64496" / "64496" to "AS64496"; undefined if it is not a 32-bit AS number. */
export function normalizeAsn(value: string) {
  const m = /^(?:as)?\s*(\d{1,10})$/i.exec(value.trim())
  if (!m) return undefined
  const n = Number(m[1])
  return n > 0 && n <= 4_294_967_295 ? `AS${n}` : undefined
}

/** An ISO 3166-1 alpha-2 code that `Intl.DisplayNames` knows (falls back to the shape). */
export function isCountryCode(value: string) {
  if (!/^[A-Z]{2}$/.test(value)) return false
  try {
    const name = new Intl.DisplayNames(["en"], { type: "region" }).of(value)
    return !!name && name !== value
  } catch {
    return true
  }
}

/** Why a decision value does not fit its scope, or undefined when it does. */
export type DecisionValueError = "required" | "ip" | "range" | "country" | "as"

/** Validates the value of a decision for its scope. */
export function validateDecisionValue(
  scope: DecisionScope,
  raw: string
): DecisionValueError | undefined {
  const value = raw.trim()
  if (!value) return "required"
  switch (scope) {
    case "ip":
      return isIP(value) ? undefined : "ip"
    case "range":
      return isCidr(value) ? undefined : "range"
    case "country":
      return isCountryCode(value.toUpperCase()) ? undefined : "country"
    case "as":
      return normalizeAsn(value) ? undefined : "as"
  }
}

/** The scope a value most likely has, to prefill a form: ip, range, as or country. */
export function guessScope(value: string): DecisionScope | undefined {
  const v = value.trim()
  if (isIP(v)) return "ip"
  if (isCidr(v)) return "range"
  if (/^as\d+$/i.test(v)) return "as"
  if (/^[a-z]{2}$/i.test(v)) return "country"
  return undefined
}

/** The /24 (IPv4) or /64 (IPv6) range of an address, for "ban range". */
export function rangeOf(ip: string) {
  if (isIPv4(ip)) return `${ip.split(".").slice(0, 3).join(".")}.0/24`
  if (isIPv6(ip)) {
    const [head, tail = ""] = ip.split("::")
    const h = head ? head.split(":") : []
    const t = tail ? tail.split(":") : []
    const groups = [...h, ...Array(8 - h.length - t.length).fill("0"), ...t]
    return `${groups.slice(0, 4).join(":")}::/64`
  }
  return ip
}

/* -------------------------------------------------------------------------------------------------
 * Durations
 * -----------------------------------------------------------------------------------------------*/

const UNITS: Record<string, number> = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
}

/** Parses "90s", "30m", "4h", "1h30m" or "7d" to milliseconds; undefined if invalid. */
export function parseDuration(value: string) {
  const v = value.trim().toLowerCase()
  if (!/^(\d+[smhd])+$/.test(v)) return undefined
  let total = 0
  for (const [, n, unit] of v.matchAll(/(\d+)([smhd])/g))
    total += Number(n) * UNITS[unit]
  return total > 0 ? total : undefined
}

/**
 * A remaining or elapsed time as its two largest units, "3d 4h", "4h 05m", "12m 09s" or "42s"
 * (locale-independent unit letters, like the CLI).
 */
export function formatSpan(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86_400)
  const h = Math.floor((s % 86_400) / 3_600)
  const m = Math.floor((s % 3_600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, "0")
  if (d) return `${d}d ${h}h`
  if (h) return `${h}h ${pad(m)}m`
  if (m) return `${m}m ${pad(sec)}s`
  return `${sec}s`
}

/** "5 min ago" style relative time in `locale`. */
export function formatAgo(at: number, now: number, locale = "en-US") {
  const rtf = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
    style: "short",
  })
  const s = Math.round((at - now) / 1000)
  const abs = Math.abs(s)
  if (abs < 60) return rtf.format(s, "second")
  if (abs < 3_600) return rtf.format(Math.round(s / 60), "minute")
  if (abs < 86_400) return rtf.format(Math.round(s / 3_600), "hour")
  return rtf.format(Math.round(s / 86_400), "day")
}

/** Date and time in `locale`, 24 hours, UTC unless a time zone is given. */
export function formatDateTime(at: number, locale = "en-US", timeZone = "UTC") {
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    hourCycle: "h23",
    timeZone,
  }).format(at)
}

/* -------------------------------------------------------------------------------------------------
 * Clock and media stores
 * -----------------------------------------------------------------------------------------------*/

/** A clock store that re-reads `now` every `interval` ms while subscribed. */
export function createClock(
  now: () => number,
  initial: number,
  interval: number
) {
  let value = initial
  return {
    get: () => value,
    subscribe: (listener: () => void) => {
      value = now()
      const timer = setInterval(() => {
        value = now()
        listener()
      }, interval)
      return () => clearInterval(timer)
    },
  }
}

/**
 * The current time, re-read every `interval` ms while mounted (countdowns, "last seen"). `now`
 * reads the clock (default `Date.now`; demos pass a shifted mock clock) and must be a stable
 * function; `initial` is the value on the server and in the first client render, so hydration
 * matches.
 */
export function useNow(
  now: () => number = Date.now,
  initial?: number,
  interval = 1_000
) {
  const clock = React.useMemo(
    () => createClock(now, initial ?? now(), interval),
    [now, initial, interval]
  )
  const server = initial ?? clock.get()
  return React.useSyncExternalStore(clock.subscribe, clock.get, () => server)
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

function subscribeReducedMotion(listener: () => void) {
  const media = window.matchMedia(reducedMotionQuery)
  media.addEventListener("change", listener)
  return () => media.removeEventListener("change", listener)
}

/** Whether the person asked for reduced motion (false on the server). */
export function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false
  )
}

/** Formats an AS number and name: "AS64496 Example Hosting". */
export function formatAs(asNumber?: number, asName?: string) {
  if (!asNumber) return asName ?? ""
  return asName ? `AS${asNumber} ${asName}` : `AS${asNumber}`
}
