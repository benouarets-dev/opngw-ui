// Formatting helpers shared by the commerce, storefront and support items. Money is always an
// integer amount of minor units (cents); the locale and currency come from the caller.
import * as React from "react"

/** The locale and currency a component formats with. */
export interface MoneyFormat {
  /** A BCP 47 locale, e.g. `en-US` or `de-DE` (default: `en-US`). */
  locale?: string
  /** An ISO 4217 currency code, e.g. `USD` or `EUR` (default: `USD`). */
  currency?: string
}

const cache = new Map<string, Intl.NumberFormat>()

function numberFormat(key: string, make: () => Intl.NumberFormat) {
  let format = cache.get(key)
  if (!format) {
    format = make()
    cache.set(key, format)
  }
  return format
}

/** The number of minor units of a currency (2 for USD and EUR, 0 for JPY). */
export function currencyDigits(currency = "EUR") {
  return (
    numberFormat(
      `digits:${currency}`,
      () => new Intl.NumberFormat("en-US", { style: "currency", currency })
    ).resolvedOptions().maximumFractionDigits ?? 2
  )
}

/**
 * Formats an integer amount of minor units as money: `formatMoney(129900, { locale: "de-DE",
 * currency: "EUR" })` → `1.299,00 €`. `compact` drops the decimals of whole amounts.
 */
export function formatMoney(
  cents: number,
  { locale = "en-US", currency = "EUR" }: MoneyFormat = {},
  {
    compact = false,
    signed = false,
  }: { compact?: boolean; signed?: boolean } = {}
) {
  const digits = currencyDigits(currency)
  const value = cents / 10 ** digits
  const whole = compact && Number.isInteger(value)
  return numberFormat(
    `money:${locale}:${currency}:${whole}:${signed}`,
    () =>
      new Intl.NumberFormat(locale ?? "en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: whole ? 0 : digits,
        maximumFractionDigits: whole ? 0 : digits,
        signDisplay: signed ? "exceptZero" : "auto",
      })
  ).format(value)
}

/** Parses a typed amount ("12.50", "12,50", "1.299,00") into minor units, or `null`. */
export function parseMoney(text: string, currency = "EUR"): number | null {
  const cleaned = text.replace(/[^\d.,-]/g, "")
  if (!cleaned) return null
  const lastSep = Math.max(cleaned.lastIndexOf("."), cleaned.lastIndexOf(","))
  const digits = currencyDigits(currency)
  let normal = cleaned
  if (lastSep >= 0 && cleaned.length - lastSep - 1 <= digits) {
    normal =
      cleaned.slice(0, lastSep).replace(/[.,]/g, "") +
      "." +
      cleaned.slice(lastSep + 1)
  } else {
    normal = cleaned.replace(/[.,]/g, "")
  }
  const value = Number(normal)
  return Number.isFinite(value) ? Math.round(value * 10 ** digits) : null
}

/** Formats a plain number in a locale (counts, stock, percentages with `options`). */
export function formatNumber(
  value: number,
  locale = "en-US",
  options: Intl.NumberFormatOptions = {}
) {
  return numberFormat(
    `num:${locale}:${JSON.stringify(options)}`,
    () => new Intl.NumberFormat(locale ?? "en-US", options)
  ).format(value)
}

const pluralCache = new Map<string, Intl.PluralRules>()

/**
 * Picks the label for a count: `one` when the locale's plural rules call the
 * count singular ("1 item"), `other` otherwise ("2 items"). Without `one` the
 * plural label is used for every count, so older label objects keep working.
 */
export function pluralLabel(
  count: number,
  other: string,
  one: string | undefined,
  locale = "en-US"
) {
  if (one === undefined) return other
  let rules = pluralCache.get(locale)
  if (!rules) {
    rules = new Intl.PluralRules(locale ?? "en-US")
    pluralCache.set(locale, rules)
  }
  return rules.select(count) === "one" ? one : other
}

/** Formats an ISO date or date-time (`dateStyle: "medium"` by default) in UTC. */
export function formatDate(
  iso: string,
  locale = "en-US",
  options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }
) {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    timeZone: "UTC",
    ...options,
  }).format(date)
}

/** Formats an ISO date-time with date and short time in UTC. */
export function formatDateTime(iso: string, locale = "en-US") {
  return formatDate(iso, locale, { dateStyle: "medium", timeStyle: "short" })
}

/** Formats a duration in minutes as "2 h 15 min" style text with Intl units. */
export function formatMinutes(minutes: number, locale = "en-US") {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  const unit = (value: number, u: "hour" | "minute") =>
    formatNumber(value, locale, {
      style: "unit",
      unit: u,
      unitDisplay: "narrow",
    })
  if (h === 0) return unit(m, "minute")
  if (m === 0) return unit(h, "hour")
  return `${unit(h, "hour")} ${unit(m, "minute")}`
}

/**
 * State that is controlled when `value` is defined and internal otherwise; `onChange` hears every
 * change either way. Used by the editors that take `value`/`defaultValue`/`onValueChange`.
 */
export function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void
) {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner
  const set = (next: T | ((prev: T) => T)) => {
    const resolved =
      typeof next === "function" ? (next as (prev: T) => T)(current) : next
    if (!controlled) setInner(resolved)
    onChange?.(resolved)
  }
  return [current, set] as const
}

/** A short random-looking but deterministic id for new rows (`prefix-1`, `prefix-2`, …). */
export function makeIdFactory(prefix: string, start = 1) {
  let n = start
  return () => `${prefix}-${n++}`
}
