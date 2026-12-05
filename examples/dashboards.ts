// Deterministic sample data for the dashboard previews (no randomness, so server and client agree).

const HOUR = 3_600_000
const DAY = 24 * HOUR
/** A fixed moment, so the preview renders the same everywhere. */
export const NOW = Date.UTC(2026, 0, 15, 12)

const wave = (i: number, base: number, amp: number, phase = 0, period = 3) =>
  Math.max(0, Math.round(base + amp * Math.sin(i / period + phase)))

/** A pseudo-random but fixed number in [0, 1) for index `i`. */
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

const time = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
})
/** "11:00" for a timestamp, in UTC so every render agrees. */
export const hourLabel = (at: number) => time.format(new Date(at))

export const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1 })
export const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})
export const ms = (value: number) => `${number.format(value)} ms`

/** 24 hourly points of the headline metrics. */
export const hourly = Array.from({ length: 24 }, (_, i) => ({
  at: NOW - (23 - i) * HOUR,
  requests: wave(i, 1200, 600),
  errors: i % 7 === 3 ? wave(i, 14, 8) : wave(i, 3, 2, 1),
  visitors: wave(i, 420, 160, 1.2),
  cpu: wave(i, 46, 18, 2.1, 4),
  p50: wave(i, 38, 8, 0.4),
  p95: wave(i, 140, 40, 1.1),
  p99: wave(i, 320, 120, 1.6) + (i === 17 ? 380 : 0),
}))

export const KPIS = {
  requests: hourly.reduce((sum, h) => sum + h.requests, 0),
  errors: hourly.reduce((sum, h) => sum + h.errors, 0),
  visitors: hourly.reduce((sum, h) => sum + h.visitors, 0),
  p95: hourly[hourly.length - 1].p95,
}

/** Traffic by device class. */
export const devices = [
  { key: "desktop", label: "Desktop", value: 18_420 },
  { key: "mobile", label: "Mobile", value: 12_960 },
  { key: "tablet", label: "Tablet", value: 2_310 },
  { key: "bot", label: "Bots", value: 1_140 },
]

/** Requests by status class. */
export const statusClasses = [
  { key: "2xx", label: "2xx", value: 27_840 },
  { key: "3xx", label: "3xx", value: 4_120 },
  { key: "4xx", label: "4xx", value: 1_310 },
  { key: "5xx", label: "5xx", value: 182 },
]

/** Top routes by requests. */
export const topRoutes = [
  { key: "/api/orders", label: "/api/orders", value: 9_840 },
  { key: "/api/cart", label: "/api/cart", value: 7_215 },
  { key: "/", label: "/", value: 5_402 },
  { key: "/products", label: "/products", value: 3_960 },
  { key: "/api/auth", label: "/api/auth", value: 2_118 },
  { key: "/checkout", label: "/checkout", value: 1_203 },
]

/** Checkout funnel. */
export const funnel = [
  { key: "visit", label: "Visited store", value: 24_800 },
  { key: "product", label: "Viewed product", value: 14_120 },
  { key: "cart", label: "Added to cart", value: 4_380 },
  { key: "checkout", label: "Started checkout", value: 2_210 },
  { key: "paid", label: "Paid", value: 1_486 },
]

/** Storage by bucket. */
export const buckets = [
  { key: "media", label: "media", value: 182 },
  { key: "backups", label: "backups", value: 141 },
  { key: "logs", label: "logs", value: 64 },
  { key: "exports", label: "exports", value: 28 },
  { key: "assets", label: "assets", value: 19 },
  { key: "uploads", label: "uploads", value: 12 },
  { key: "tmp", label: "tmp", value: 4 },
]

/** Response size against duration per route, two applications. */
export const scatter = [
  {
    key: "shop",
    label: "shop",
    points: Array.from({ length: 28 }, (_, i) => ({
      x: Math.round(4 + noise(i) * 180),
      y: Math.round(20 + noise(i + 40) * 160 + i * 2),
    })),
  },
  {
    key: "api",
    label: "api",
    points: Array.from({ length: 22 }, (_, i) => ({
      x: Math.round(1 + noise(i + 90) * 60),
      y: Math.round(8 + noise(i + 140) * 70),
    })),
  },
]

const isoDay = (at: number) => new Date(at).toISOString().slice(0, 10)

/** One year of daily deployments, oldest first, ending on NOW. */
export const deploymentDays = Array.from({ length: 365 }, (_, i) => {
  const at = NOW - (364 - i) * DAY
  const weekday = new Date(at).getUTCDay()
  const weekend = weekday === 0 || weekday === 6
  const n = noise(i)
  return {
    date: isoDay(at),
    value: weekend ? (n > 0.85 ? 1 : 0) : n < 0.2 ? 0 : Math.round(n * 9),
  }
})

/** Requests per hour of the week, Monday first. */
export const weekHours = Array.from({ length: 7 }, (_, day) =>
  Array.from({ length: 24 }, (_, hour) => {
    const office = hour >= 8 && hour <= 18 ? 1 : 0.25
    const weekend = day >= 5 ? 0.4 : 1
    return Math.round(
      (200 + 1400 * office * weekend) * (0.8 + noise(day * 24 + hour) * 0.4)
    )
  })
)

/** 90 days of uptime, oldest first. */
export const uptimeDays = Array.from({ length: 90 }, (_, i) => {
  const date = isoDay(NOW - (89 - i) * DAY)
  if (i === 23)
    return {
      date,
      status: "down" as const,
      uptime: 0.962,
      note: "Database failover, 55 min",
    }
  if (i === 61 || i === 62)
    return {
      date,
      status: "degraded" as const,
      uptime: 0.997,
      note: "Elevated latency",
    }
  if (i < 4) return { date, status: "none" as const }
  return { date, status: "up" as const, uptime: 1 }
})
