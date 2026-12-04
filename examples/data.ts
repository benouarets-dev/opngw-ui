// Deterministic sample data for the previews (no randomness, so server and client agree).

const HOUR = 3_600_000
/** A fixed day, so the preview renders the same everywhere. */
export const END = Date.UTC(2026, 0, 15, 12)

const wave = (i: number, base: number, amp: number, phase = 0) =>
  Math.max(0, Math.round(base + amp * Math.sin(i / 3 + phase)))

export const hours = Array.from({ length: 24 }, (_, i) => ({
  at: END - (24 - i) * HOUR,
  requests: wave(i, 1200, 600),
  errors: i % 7 === 3 ? wave(i, 12, 8) : wave(i, 2, 2, 1),
  p95: wave(i, 180, 60, 2),
}))

export const buckets = Array.from({ length: 60 }, (_, i) => ({
  at: END - (60 - i) * 60_000,
  size: 60_000,
  ok: i % 11 === 5 ? 0 : wave(i, 40, 25),
  errors: i % 13 === 4 ? wave(i, 6, 4) : 0,
}))

export const routes = [
  { key: "api.example.com/v1", rps: 42.5, error_rate: 0.002 },
  { key: "example.com/", rps: 18.1, error_rate: 0.03 },
  { key: "example.com/assets", rps: 9.4, error_rate: 0 },
  { key: "admin.example.com/", rps: 1.2, error_rate: 0.12 },
]

const time = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})
/** "11:00" for a timestamp, in UTC so every render agrees. */
export const hourLabel = (at: number) => time.format(new Date(at))

export const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 })
