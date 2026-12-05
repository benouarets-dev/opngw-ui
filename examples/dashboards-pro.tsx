// Deterministic example data of the dashboards-pro items and blocks: a SaaS company over 2026
// (MRR, plans, churn, cohorts), an online shop, an infrastructure fleet and marketing channels.
// No randomness, so server and client agree and screenshots are stable.

/** A pseudo-random but fixed number in [0, 1) for index `i`. */
export const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export const LOCALE = "en"

export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

export const usd = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})
export const usdCompact = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
})
export const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})
export const pct = new Intl.NumberFormat("en", {
  style: "percent",
  maximumFractionDigits: 1,
})

/** Revenue by plan per month (USD k). */
export const revenueByPlan = MONTHS.map((month, i) => ({
  month,
  starter: Math.round(42 + i * 1.6 + noise(i) * 6),
  pro: Math.round(88 + i * 5.2 + noise(i + 20) * 10),
  business: Math.round(64 + i * 4.1 + noise(i + 40) * 12),
  enterprise: Math.round(120 + i * 7.5 + noise(i + 60) * 18),
}))

export const PLAN_SERIES = [
  { key: "starter", label: "Starter" },
  { key: "pro", label: "Pro" },
  { key: "business", label: "Business" },
  { key: "enterprise", label: "Enterprise" },
]

/** Signups (bars) and activations (line) per month, same unit. */
export const signups = MONTHS.map((month, i) => ({
  month,
  signups: Math.round(820 + i * 46 + noise(i + 3) * 140),
  activated: Math.round(510 + i * 34 + noise(i + 9) * 90),
  target: 700 + i * 40,
}))

/** MRR movements of December (USD). */
export const mrrMovements = [
  { key: "start", label: "Nov MRR", value: 412_000, kind: "total" as const },
  { key: "new", label: "New", value: 38_400 },
  { key: "expansion", label: "Expansion", value: 21_700 },
  { key: "reactivation", label: "Reactivation", value: 4_200 },
  { key: "contraction", label: "Contraction", value: -9_800 },
  { key: "churn", label: "Churn", value: -17_300 },
  { key: "end", label: "Dec MRR", value: 0, kind: "total" as const },
]

/** MRR per month (USD). */
export const mrr = MONTHS.map((month, i) => ({
  month,
  mrr: Math.round(286_000 + i * 12_400 + noise(i + 5) * 6_000),
  forecast: null as number | null,
}))

/** Churn by month, by reason (share of customers). */
export const churnReasons = MONTHS.map((month, i) => ({
  month,
  price: +(0.006 + noise(i + 1) * 0.004).toFixed(4),
  product: +(0.004 + noise(i + 2) * 0.003).toFixed(4),
  support: +(0.002 + noise(i + 3) * 0.002).toFixed(4),
  other: +(0.002 + noise(i + 4) * 0.002).toFixed(4),
}))

/** Monthly retention cohorts: share of customers still active after n months. */
export const cohorts = MONTHS.slice(0, 8).map((month, c) => ({
  cohort: `${month} 2026`,
  size: Math.round(400 + noise(c + 7) * 220),
  retention: Array.from({ length: 8 - c }, (_, m) =>
    m === 0
      ? 1
      : +Math.max(0.3, 1 - m * 0.06 - noise(c * 9 + m) * 0.05).toFixed(3)
  ),
}))

/** Response times in ms per region (box plot samples). */
export const latencySamples = [
  "eu-central",
  "eu-west",
  "us-east",
  "us-west",
  "ap-south",
].map((region, r) => ({
  key: region,
  label: region,
  values: Array.from({ length: 60 }, (_, i) =>
    Math.round(
      40 +
        r * 18 +
        noise(r * 100 + i) * (60 + r * 10) +
        (i % 29 === 0 ? 220 : 0)
    )
  ),
}))

/** Order values in USD (histogram). */
export const orderValues = Array.from({ length: 400 }, (_, i) =>
  Math.round(
    20 +
      noise(i) * 60 +
      noise(i + 500) * 60 +
      (i % 9 === 0 ? noise(i + 9) * 240 : 0)
  )
)

/** Conversion rate per channel this and last quarter (slope chart). */
export const channelConversion = [
  { key: "organic", label: "Organic search", before: 0.031, after: 0.038 },
  { key: "paid", label: "Paid search", before: 0.044, after: 0.036 },
  { key: "social", label: "Social", before: 0.012, after: 0.016 },
  { key: "email", label: "Email", before: 0.052, after: 0.061 },
  { key: "referral", label: "Referral", before: 0.027, after: 0.026 },
]

/** Feature scores of three plans (radar), 0–100. */
export const planScores = [
  { axis: "Performance", starter: 52, pro: 78, enterprise: 94 },
  { axis: "Security", starter: 60, pro: 74, enterprise: 96 },
  { axis: "Support", starter: 35, pro: 70, enterprise: 92 },
  { axis: "Integrations", starter: 48, pro: 82, enterprise: 88 },
  { axis: "Analytics", starter: 40, pro: 76, enterprise: 90 },
  { axis: "Price", starter: 95, pro: 70, enterprise: 45 },
]

/** Revenue by region → country (drill-down pie). */
export const revenueByRegion = [
  {
    key: "emea",
    label: "EMEA",
    children: [
      { key: "de", label: "Germany", value: 182_000 },
      { key: "uk", label: "United Kingdom", value: 121_000 },
      { key: "fr", label: "France", value: 76_000 },
      { key: "nl", label: "Netherlands", value: 41_000 },
    ],
  },
  {
    key: "amer",
    label: "Americas",
    children: [
      { key: "us", label: "United States", value: 264_000 },
      { key: "ca", label: "Canada", value: 52_000 },
      { key: "br", label: "Brazil", value: 23_000 },
    ],
  },
  {
    key: "apac",
    label: "APAC",
    children: [
      { key: "jp", label: "Japan", value: 64_000 },
      { key: "au", label: "Australia", value: 48_000 },
      { key: "in", label: "India", value: 31_000 },
    ],
  },
]

/** Traffic sources → landing → outcome (sankey). */
export const funnelFlow = {
  nodes: [
    { key: "search", label: "Search", column: 0 },
    { key: "social", label: "Social", column: 0 },
    { key: "email", label: "Email", column: 0 },
    { key: "home", label: "Home", column: 1 },
    { key: "pricing", label: "Pricing", column: 1 },
    { key: "docs", label: "Docs", column: 1 },
    { key: "signup", label: "Signed up", column: 2 },
    { key: "left", label: "Left", column: 2 },
  ],
  links: [
    { source: "search", target: "home", value: 4200 },
    { source: "search", target: "docs", value: 2600 },
    { source: "search", target: "pricing", value: 1400 },
    { source: "social", target: "home", value: 1800 },
    { source: "social", target: "pricing", value: 600 },
    { source: "email", target: "pricing", value: 1300 },
    { source: "email", target: "home", value: 500 },
    { source: "home", target: "signup", value: 1300 },
    { source: "home", target: "left", value: 5200 },
    { source: "pricing", target: "signup", value: 1700 },
    { source: "pricing", target: "left", value: 1600 },
    { source: "docs", target: "signup", value: 700 },
    { source: "docs", target: "left", value: 1900 },
  ],
}

/** Services with a 30-day series each (sparkline table, small multiples). */
export const services = [
  "api",
  "web",
  "worker",
  "auth",
  "billing",
  "search",
].map((name, s) => ({
  key: name,
  label: name,
  requests: Math.round(40_000 + noise(s + 1) * 260_000),
  errorRate: +(0.001 + noise(s + 30) * 0.02).toFixed(4),
  p95: Math.round(80 + noise(s + 60) * 320),
  series: Array.from({ length: 30 }, (_, d) =>
    Math.round(
      100 +
        s * 20 +
        Math.sin(d / 3 + s) * 30 +
        noise(s * 50 + d) * 40 +
        (s === 2 && d > 24 ? 90 : 0)
    )
  ),
}))

/** Quarterly KPIs against targets with ranges (bullet chart). */
export const kpiTargets = [
  {
    key: "revenue",
    label: "Revenue",
    unit: "USD k",
    value: 1_840,
    target: 2_000,
    ranges: [1_200, 1_700, 2_200],
  },
  {
    key: "nps",
    label: "NPS",
    unit: "points",
    value: 47,
    target: 40,
    ranges: [20, 40, 60],
  },
  {
    key: "customers",
    label: "New customers",
    unit: "accounts",
    value: 312,
    target: 350,
    ranges: [200, 300, 400],
  },
  {
    key: "uptime",
    label: "Uptime",
    unit: "%",
    value: 99.93,
    target: 99.9,
    ranges: [99.5, 99.8, 100],
    min: 99,
  },
]

/** Net revenue retention by segment (diverging bars, change vs last year in points). */
export const nrrChange = [
  { key: "smb", label: "SMB", value: -4.2 },
  { key: "mid", label: "Mid-market", value: 2.6 },
  { key: "ent", label: "Enterprise", value: 7.9 },
  { key: "edu", label: "Education", value: -1.4 },
  { key: "gov", label: "Public sector", value: 3.1 },
]

/** Ticket backlog per team, open vs. target (bars with targets). */
export const teamBacklog = [
  { key: "platform", label: "Platform", value: 42, target: 35 },
  { key: "billing", label: "Billing", value: 18, target: 25 },
  { key: "growth", label: "Growth", value: 27, target: 30 },
  { key: "mobile", label: "Mobile", value: 36, target: 30 },
]

/** Lead response times in hours per rep (dot plot / lollipop / dumbbell). */
export const repResponse = [
  { key: "ana", label: "Ana Ruiz", value: 1.4, before: 2.6 },
  { key: "ben", label: "Ben Okafor", value: 2.1, before: 1.8 },
  { key: "chen", label: "Chen Wei", value: 0.9, before: 1.7 },
  { key: "dana", label: "Dana Kim", value: 3.4, before: 4.1 },
  { key: "eli", label: "Eli Novak", value: 1.8, before: 2.2 },
  { key: "fay", label: "Fay Moreau", value: 2.7, before: 2.4 },
]

/** Daily active users per weekday for 12 weeks (area / streamgraph). */
export const trafficBySource = Array.from({ length: 26 }, (_, w) => ({
  week: `W${w + 1}`,
  organic: Math.round(3200 + w * 60 + Math.sin(w / 3) * 400 + noise(w) * 300),
  paid: Math.round(1800 + Math.sin(w / 2 + 1) * 700 + noise(w + 40) * 200),
  social: Math.round(900 + w * 30 + noise(w + 80) * 300),
  email: Math.round(700 + Math.sin(w / 4 + 2) * 300 + noise(w + 120) * 150),
  referral: Math.round(400 + noise(w + 160) * 200),
}))

export const SOURCE_SERIES = [
  { key: "organic", label: "Organic" },
  { key: "paid", label: "Paid" },
  { key: "social", label: "Social" },
  { key: "email", label: "Email" },
  { key: "referral", label: "Referral" },
]

/** A year of daily commits from 2026-01-01 (calendar heatmap). */
export const commitDays = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)
  const weekday = new Date(Date.UTC(2026, 0, 1 + i)).getUTCDay()
  const weekend = weekday === 0 || weekday === 6
  const v = noise(i * 3)
  return {
    date,
    value: weekend ? (v > 0.8 ? Math.round(v * 4) : 0) : Math.round(v * v * 18),
  }
})

/** Goals of the quarter (progress rings). */
export const quarterGoals = [
  { key: "arr", label: "ARR", value: 4.6, target: 5, unit: "M USD" },
  { key: "logos", label: "New logos", value: 128, target: 150, unit: "" },
  { key: "nps", label: "NPS", value: 47, target: 45, unit: "" },
  { key: "uptime", label: "Uptime", value: 99.95, target: 99.9, unit: "%" },
]

/** Weekly revenue actuals and a forecast with a band (KPI with target and forecast). */
export const weeklyRevenue = Array.from({ length: 13 }, (_, w) => {
  const actual =
    w < 9 ? Math.round(118_000 + w * 4_200 + noise(w) * 9_000) : null
  const forecast = w >= 8 ? Math.round(152_000 + (w - 8) * 4_600) : null
  return {
    label: `W${w + 1}`,
    actual,
    forecast,
    low: forecast === null ? null : forecast - (w - 7) * 3_500,
    high: forecast === null ? null : forecast + (w - 7) * 3_500,
  }
})

// --- Dashboard features (pivot, chart builder, cross-filtering, annotations, table chart) ---

const SALES_REGIONS: [string, string[]][] = [
  ["EMEA", ["Germany", "France", "United Kingdom"]],
  ["Americas", ["United States", "Canada"]],
  ["APAC", ["Japan", "Australia"]],
]
const SALES_CATEGORIES = ["Hardware", "Software", "Services"]
const SALES_QUARTERS = ["Q1", "Q2", "Q3", "Q4"]

/** Order lines of a year: region, country, category, quarter, revenue (USD), orders, margin. */
export const salesRows = SALES_REGIONS.flatMap(([region, countries], r) =>
  countries.flatMap((country, c) =>
    SALES_CATEGORIES.flatMap((category, k) =>
      SALES_QUARTERS.map((quarter, q) => {
        const i = r * 100 + c * 20 + k * 5 + q
        const orders = Math.round(20 + noise(i) * 80 + q * 6)
        return {
          region,
          country,
          category,
          quarter,
          orders,
          revenue: Math.round(orders * (180 + k * 140 + noise(i + 7) * 90)),
          margin: +(0.18 + k * 0.09 + noise(i + 11) * 0.08).toFixed(3),
        }
      })
    )
  )
)

/** The filter dimensions of the sales data. */
export const salesDimensions = [
  {
    key: "region",
    label: "Region",
    options: SALES_REGIONS.map(([r]) => ({ value: r, label: r })),
  },
  {
    key: "category",
    label: "Category",
    options: SALES_CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  {
    key: "quarter",
    label: "Quarter",
    options: SALES_QUARTERS.map((q) => ({ value: q, label: q })),
  },
]

/** Daily requests and errors over 60 days from 2026-10-01 (annotated time chart). */
export const dailyTraffic = Array.from({ length: 60 }, (_, d) => {
  const date = new Date(Date.UTC(2026, 9, 1 + d)).toISOString().slice(0, 10)
  const incident = d >= 33 && d <= 35
  return {
    date,
    requests: Math.round(
      52_000 +
        d * 380 +
        Math.sin(d / 3.5) * 6_000 +
        noise(d + 300) * 4_000 -
        (incident ? 18_000 : 0)
    ),
    errors: Math.round(
      300 + noise(d + 400) * 160 + (incident ? 2_400 : 0) + (d === 18 ? 900 : 0)
    ),
  }
})

/** Releases, incidents and campaigns on the daily traffic. */
export const trafficAnnotations = [
  {
    id: "a1",
    kind: "marker" as const,
    x: "2026-10-12",
    title: "v2.4 released",
    note: "New edge cache; p95 down 18 %.",
    tone: "release" as const,
  },
  {
    id: "a2",
    kind: "marker" as const,
    x: "2026-10-19",
    title: "Config rollback",
    note: "A bad rate-limit rule raised 429s for 40 minutes.",
    tone: "incident" as const,
  },
  {
    id: "a3",
    kind: "range" as const,
    x: "2026-11-03",
    x2: "2026-11-05",
    title: "eu-central outage",
    note: "Storage degradation in one zone; failover after 3 h.",
    tone: "incident" as const,
  },
  {
    id: "a4",
    kind: "range" as const,
    x: "2026-11-20",
    x2: "2026-11-27",
    title: "Black Friday campaign",
    tone: "campaign" as const,
  },
]

/** Datasets of the chart builder. */
export const builderDatasets = [
  {
    key: "sales",
    label: "Sales",
    fields: [
      { key: "region", label: "Region", role: "dimension" as const },
      { key: "country", label: "Country", role: "dimension" as const },
      { key: "category", label: "Category", role: "dimension" as const },
      { key: "quarter", label: "Quarter", role: "dimension" as const },
      {
        key: "revenue",
        label: "Revenue",
        role: "measure" as const,
        unit: "USD",
      },
      {
        key: "orders",
        label: "Orders",
        role: "measure" as const,
        unit: "orders",
      },
      {
        key: "margin",
        label: "Margin",
        role: "measure" as const,
        unit: "share",
      },
    ],
    rows: salesRows,
  },
  {
    key: "traffic",
    label: "Traffic",
    fields: [
      { key: "date", label: "Day", role: "dimension" as const },
      {
        key: "requests",
        label: "Requests",
        role: "measure" as const,
        unit: "requests",
      },
      {
        key: "errors",
        label: "Errors",
        role: "measure" as const,
        unit: "requests",
      },
    ],
    rows: dailyTraffic,
  },
]

/** Products of a shop with a 14-day sales series (table chart). */
export const productTable = [
  "Aero desk lamp",
  "Linen throw",
  "Oak side table",
  "Ceramic mug set",
  "Wool rug 160×230",
  "Glass carafe",
  "Walnut shelf",
  "Cotton bedding",
].map((name, p) => {
  const series = Array.from({ length: 14 }, (_, d) =>
    Math.round(
      20 + noise(p * 40 + d) * 30 + (p === 4 ? d * 2 : 0) - (p === 6 ? d : 0)
    )
  )
  const units = series.reduce((s, v) => s + v, 0)
  return {
    id: `p${p + 1}`,
    product: name,
    category: p % 3 === 0 ? "Lighting" : p % 3 === 1 ? "Textiles" : "Furniture",
    units,
    revenue: Math.round(units * (24 + noise(p + 90) * 120)),
    change: +((noise(p + 70) - 0.45) * 0.5).toFixed(3),
    stock: Math.round(noise(p + 50) * 180),
    returnRate: +(0.01 + noise(p + 60) * 0.09).toFixed(3),
    series,
  }
})
