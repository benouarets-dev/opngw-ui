// Shared helpers of the web-analytics items: flags, country names, durations and changes against
// the previous period. Pure functions, no state, safe on the server.

/** The flag emoji of an ISO 3166-1 alpha-2 code ("DE" → 🇩🇪); empty for anything else. */
export function flagEmoji(code: string | undefined | null) {
  if (!code || !/^[a-z]{2}$/i.test(code)) return ""
  const upper = code.toUpperCase()
  return String.fromCodePoint(
    ...[...upper].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  )
}

const regionNames = new Map<string, Intl.DisplayNames | null>()

/** The name of a country code in `locale` ("DE" → "Germany"), or the code if unknown. */
export function countryName(code: string, locale = "en-US") {
  if (!regionNames.has(locale)) {
    try {
      regionNames.set(
        locale,
        new Intl.DisplayNames([locale], { type: "region" })
      )
    } catch {
      regionNames.set(locale, null)
    }
  }
  try {
    return regionNames.get(locale)?.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

/** A visit duration in seconds as "1m 05s" or "1h 02m" (locale-independent units). */
export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`
}

/** The direction and size of a change against the previous period. */
export interface AnalyticsChange {
  direction: "up" | "down" | "flat"
  /** Relative change (0.12 = +12 %) or, for rates, the difference in percentage points. */
  delta: number
}

/**
 * The change from `previous` to `current`: relative for counts, in percentage points for rates
 * (`rate: true`, values in 0–1). Changes under half a percent count as flat. `undefined` without a
 * previous value (or a relative change from zero).
 */
export function changeOf(
  current: number,
  previous: number | undefined | null,
  rate = false
): AnalyticsChange | undefined {
  if (previous === undefined || previous === null) return undefined
  const delta = rate
    ? (current - previous) * 100
    : previous === 0
      ? Number.NaN
      : (current - previous) / previous
  if (!Number.isFinite(delta)) return undefined
  const flat = rate ? Math.abs(delta) < 0.05 : Math.abs(delta) < 0.005
  return { direction: flat ? "flat" : delta > 0 ? "up" : "down", delta }
}

/** Replaces `{name}` placeholders in a label. */
export function fillLabel(
  template: string,
  values: Record<string, string | number>
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in values ? String(values[key]) : `{${key}}`
  )
}
