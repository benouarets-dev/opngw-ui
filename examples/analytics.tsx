// Example data of the web-analytics items: "Acme Cloud", a SaaS site with ~40 pages, visitors
// from 30 countries, 90 days shown plus 90 days before them for the comparison, weekly
// seasonality, slow growth, campaign spikes and deploys. Anonymous visits only (a random visitor
// number stands in for the daily-rotating hash a real tracker would use). Deterministic: a seeded
// generator, so server and client render the same and screenshots are stable.
import type { AnalyticsAnnotation } from "@/components/opngw/analytics-chart"
import type {
  AnalyticsChartPoint,
  AnalyticsGranularity,
} from "@/components/opngw/analytics-chart"
import {
  type AnalyticsFilter,
  matchesFilters,
} from "@/components/opngw/analytics-filter-bar"
import { countryName, flagEmoji } from "@/components/opngw/analytics-format"
import type { AnalyticsMetric } from "@/components/opngw/analytics-overview"
import type { AnalyticsSite } from "@/components/opngw/website-switcher"
import type { BreakdownTab } from "@/components/opngw/breakdown-table"
import type {
  FunnelDefinitionStep,
  FunnelStepResult,
} from "@/components/opngw/funnel-analysis"
import type {
  AnalyticsGoal,
  EventProperty,
} from "@/components/opngw/goals-and-events"
import type { RealtimeVisit } from "@/components/opngw/realtime-feed"
import type {
  RetentionCohort,
  RetentionPeriod,
} from "@/components/opngw/retention-cohorts"
import type { SiteSettingsValue } from "@/components/opngw/site-settings"
import type { JourneyPath } from "@/components/opngw/user-journey"
import type { WorldMapDatum } from "@/components/opngw/world-map"

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
/** Days generated: 90 shown and 90 before them for the comparison. */
const DAYS = 180

/** The fixed "now" of the examples: Monday, 30 November 2026, 14:00 UTC. */
export const NOW = Date.UTC(2026, 10, 30, 14)
const TODAY = Math.floor(NOW / DAY) * DAY
const FIRST_DAY = TODAY - (DAYS - 1) * DAY

/** The site of the examples. */
export const SITE = {
  id: "acme-cloud",
  name: "Acme Cloud",
  domain: "acme.dev",
  timezone: "UTC",
}

/* -------------------------------------------------------------------------------------------------
 * A seeded generator
 * -----------------------------------------------------------------------------------------------*/

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Weighted<T> = readonly (readonly [T, number])[]

function pick<T>(rnd: () => number, items: Weighted<T>): T {
  const total = items.reduce((s, [, w]) => s + w, 0)
  let r = rnd() * total
  for (const [item, w] of items) {
    r -= w
    if (r <= 0) return item
  }
  return items[items.length - 1][0]
}

/* -------------------------------------------------------------------------------------------------
 * The site and its audience
 * -----------------------------------------------------------------------------------------------*/

/** The 40 pages of the site. */
export const PAGES = [
  "/",
  "/pricing",
  "/features",
  "/features/deployments",
  "/features/databases",
  "/features/storage",
  "/features/analytics",
  "/features/edge-functions",
  "/integrations",
  "/integrations/github",
  "/integrations/gitlab",
  "/integrations/slack",
  "/docs",
  "/docs/getting-started",
  "/docs/cli",
  "/docs/deployments",
  "/docs/databases",
  "/docs/storage",
  "/docs/api",
  "/docs/sdk/typescript",
  "/docs/sdk/go",
  "/docs/sdk/python",
  "/blog",
  "/blog/launch-week",
  "/blog/postgres-branching",
  "/blog/zero-downtime-deploys",
  "/blog/privacy-first-analytics",
  "/blog/edge-caching-explained",
  "/changelog",
  "/about",
  "/careers",
  "/contact",
  "/security",
  "/legal/privacy",
  "/legal/terms",
  "/status",
  "/login",
  "/signup",
  "/signup/verify",
  "/onboarding",
] as const

/** Custom events of the site. */
export const EVENTS = [
  "signup",
  "trial_started",
  "pricing_toggle",
  "docs_search",
  "download",
  "outbound_click",
] as const

interface Country {
  code: string
  weight: number
  regions: readonly (readonly [string, readonly string[]])[]
  language: string
}

const COUNTRIES: Country[] = [
  {
    code: "US",
    weight: 24,
    language: "en-US",
    regions: [
      ["California", ["San Francisco", "Los Angeles"]],
      ["New York", ["New York"]],
      ["Texas", ["Austin"]],
      ["Washington", ["Seattle"]],
    ],
  },
  {
    code: "DE",
    weight: 13,
    language: "de-DE",
    regions: [
      ["Berlin", ["Berlin"]],
      ["Bavaria", ["Munich"]],
      ["Hamburg", ["Hamburg"]],
      ["North Rhine-Westphalia", ["Cologne"]],
    ],
  },
  {
    code: "GB",
    weight: 8,
    language: "en-GB",
    regions: [
      ["England", ["London", "Manchester"]],
      ["Scotland", ["Edinburgh"]],
    ],
  },
  {
    code: "IN",
    weight: 7,
    language: "en-IN",
    regions: [
      ["Karnataka", ["Bengaluru"]],
      ["Maharashtra", ["Mumbai", "Pune"]],
    ],
  },
  {
    code: "FR",
    weight: 5,
    language: "fr-FR",
    regions: [
      ["Île-de-France", ["Paris"]],
      ["Auvergne-Rhône-Alpes", ["Lyon"]],
    ],
  },
  {
    code: "NL",
    weight: 4,
    language: "nl-NL",
    regions: [
      ["North Holland", ["Amsterdam"]],
      ["South Holland", ["Rotterdam"]],
    ],
  },
  {
    code: "CA",
    weight: 4,
    language: "en-CA",
    regions: [
      ["Ontario", ["Toronto"]],
      ["British Columbia", ["Vancouver"]],
    ],
  },
  {
    code: "BR",
    weight: 3.5,
    language: "pt-BR",
    regions: [
      ["São Paulo", ["São Paulo"]],
      ["Rio de Janeiro", ["Rio de Janeiro"]],
    ],
  },
  {
    code: "PL",
    weight: 3,
    language: "pl-PL",
    regions: [
      ["Masovia", ["Warsaw"]],
      ["Lesser Poland", ["Kraków"]],
    ],
  },
  {
    code: "ES",
    weight: 3,
    language: "es-ES",
    regions: [
      ["Madrid", ["Madrid"]],
      ["Catalonia", ["Barcelona"]],
    ],
  },
  {
    code: "SE",
    weight: 2.5,
    language: "sv-SE",
    regions: [["Stockholm", ["Stockholm"]]],
  },
  {
    code: "CH",
    weight: 2.5,
    language: "de-CH",
    regions: [
      ["Zurich", ["Zurich"]],
      ["Geneva", ["Geneva"]],
    ],
  },
  {
    code: "AT",
    weight: 2,
    language: "de-AT",
    regions: [["Vienna", ["Vienna"]]],
  },
  {
    code: "AU",
    weight: 2.5,
    language: "en-AU",
    regions: [
      ["New South Wales", ["Sydney"]],
      ["Victoria", ["Melbourne"]],
    ],
  },
  {
    code: "JP",
    weight: 2.5,
    language: "ja-JP",
    regions: [
      ["Tokyo", ["Tokyo"]],
      ["Osaka", ["Osaka"]],
    ],
  },
  {
    code: "IT",
    weight: 2,
    language: "it-IT",
    regions: [
      ["Lombardy", ["Milan"]],
      ["Lazio", ["Rome"]],
    ],
  },
  {
    code: "UA",
    weight: 1.8,
    language: "uk-UA",
    regions: [
      ["Kyiv", ["Kyiv"]],
      ["Lviv Oblast", ["Lviv"]],
    ],
  },
  {
    code: "SG",
    weight: 1.5,
    language: "en-SG",
    regions: [["Singapore", ["Singapore"]]],
  },
  {
    code: "DK",
    weight: 1.3,
    language: "da-DK",
    regions: [["Capital Region", ["Copenhagen"]]],
  },
  {
    code: "FI",
    weight: 1.2,
    language: "fi-FI",
    regions: [["Uusimaa", ["Helsinki"]]],
  },
  { code: "NO", weight: 1.1, language: "nb-NO", regions: [["Oslo", ["Oslo"]]] },
  {
    code: "BE",
    weight: 1.2,
    language: "nl-BE",
    regions: [
      ["Brussels", ["Brussels"]],
      ["Flanders", ["Ghent"]],
    ],
  },
  {
    code: "CZ",
    weight: 1,
    language: "cs-CZ",
    regions: [["Prague", ["Prague"]]],
  },
  {
    code: "PT",
    weight: 1,
    language: "pt-PT",
    regions: [["Lisbon", ["Lisbon"]]],
  },
  {
    code: "IE",
    weight: 1,
    language: "en-IE",
    regions: [["Leinster", ["Dublin"]]],
  },
  {
    code: "KR",
    weight: 1.2,
    language: "ko-KR",
    regions: [["Seoul", ["Seoul"]]],
  },
  {
    code: "MX",
    weight: 1,
    language: "es-MX",
    regions: [["Mexico City", ["Mexico City"]]],
  },
  {
    code: "ZA",
    weight: 0.7,
    language: "en-ZA",
    regions: [
      ["Western Cape", ["Cape Town"]],
      ["Gauteng", ["Johannesburg"]],
    ],
  },
  {
    code: "IL",
    weight: 0.8,
    language: "he-IL",
    regions: [["Tel Aviv", ["Tel Aviv"]]],
  },
  {
    code: "AR",
    weight: 0.7,
    language: "es-AR",
    regions: [["Buenos Aires", ["Buenos Aires"]]],
  },
]

const DEVICES: Weighted<"desktop" | "mobile" | "tablet"> = [
  ["desktop", 64],
  ["mobile", 31],
  ["tablet", 5],
]
const BROWSERS = {
  desktop: [
    ["Chrome", 52],
    ["Firefox", 16],
    ["Safari", 15],
    ["Edge", 11],
    ["Brave", 4],
    ["Arc", 2],
  ],
  mobile: [
    ["Safari", 48],
    ["Chrome", 40],
    ["Samsung Internet", 7],
    ["Firefox", 5],
  ],
  tablet: [
    ["Safari", 70],
    ["Chrome", 30],
  ],
} as const satisfies Record<string, Weighted<string>>
const SYSTEMS = {
  desktop: [
    ["macOS", 46],
    ["Windows", 38],
    ["Linux", 16],
  ],
  mobile: [
    ["iOS", 55],
    ["Android", 45],
  ],
  tablet: [
    ["iPadOS", 72],
    ["Android", 28],
  ],
} as const satisfies Record<string, Weighted<string>>
const SCREENS = {
  desktop: [
    ["1920×1080", 34],
    ["2560×1440", 22],
    ["1440×900", 18],
    ["1536×864", 14],
    ["3840×2160", 12],
  ],
  mobile: [
    ["390×844", 34],
    ["393×852", 26],
    ["412×915", 22],
    ["375×667", 18],
  ],
  tablet: [
    ["820×1180", 55],
    ["1024×1366", 45],
  ],
} as const satisfies Record<string, Weighted<string>>

/** Where search and social visits land. */
const REFERRERS: Weighted<string> = [
  ["", 34],
  ["google.com", 30],
  ["github.com", 8],
  ["duckduckgo.com", 5],
  ["bing.com", 3],
  ["news.ycombinator.com", 3],
  ["reddit.com", 3],
  ["x.com", 2.5],
  ["linkedin.com", 2],
  ["dev.to", 2],
  ["stackoverflow.com", 2],
  ["producthunt.com", 0.8],
  ["chatgpt.com", 2.5],
  ["perplexity.ai", 1],
  ["ecosia.org", 0.6],
]

interface Campaign {
  day: number
  label: string
  boost: number
  entry: string
  referrer?: string
  utm?: [source: string, medium: string, campaign: string]
}

/** Spikes, by day index from the first generated day (90+ is the shown period). */
const CAMPAIGNS: Campaign[] = [
  {
    day: 38,
    label: "Product Hunt launch",
    boost: 2.6,
    entry: "/",
    referrer: "producthunt.com",
  },
  {
    day: 61,
    label: "Newsletter: autumn update",
    boost: 1.5,
    entry: "/changelog",
    utm: ["newsletter", "email", "autumn-update"],
  },
  {
    day: 104,
    label: "Launch week",
    boost: 2.1,
    entry: "/blog/launch-week",
    utm: ["newsletter", "email", "launch-week"],
  },
  {
    day: 105,
    label: "Launch week on Hacker News",
    boost: 1.7,
    entry: "/blog/launch-week",
    referrer: "news.ycombinator.com",
  },
  {
    day: 132,
    label: "Hacker News: privacy-first analytics",
    boost: 3.2,
    entry: "/blog/privacy-first-analytics",
    referrer: "news.ycombinator.com",
  },
  {
    day: 158,
    label: "Black Friday promo",
    boost: 1.8,
    entry: "/pricing",
    referrer: "x.com",
    utm: ["x", "social", "black-friday"],
  },
  {
    day: 171,
    label: "Postgres branching GA",
    boost: 1.6,
    entry: "/blog/postgres-branching",
    utm: ["newsletter", "email", "postgres-branching"],
  },
]

const DEPLOYS = [92, 99, 111, 118, 125, 139, 146, 153, 160, 167, 174]

/** Deploys and campaigns of the shown period, as chart annotations. */
export const ANNOTATIONS: AnalyticsAnnotation[] = [
  ...DEPLOYS.map((d, i) => ({
    at: FIRST_DAY + d * DAY + 9 * HOUR,
    label: `Deploy v2.${14 + i}.0`,
    kind: "deploy",
  })),
  ...CAMPAIGNS.map((c) => ({
    at: FIRST_DAY + c.day * DAY + 8 * HOUR,
    label: c.label,
    kind: "campaign",
  })),
].sort((a, b) => a.at - b.at)

/** The page after `page`, or `undefined` to leave. */
function nextPage(rnd: () => number, page: string, depth: number) {
  if (rnd() < (depth === 0 ? 0.42 : 0.38 + depth * 0.04)) return undefined
  if (page === "/signup") return rnd() < 0.55 ? "/signup/verify" : "/pricing"
  if (page === "/signup/verify") return "/onboarding"
  if (page === "/onboarding")
    return pick(rnd, [
      ["/docs/getting-started", 3],
      ["/docs/cli", 2],
      ["/docs", 1],
    ])
  if (page === "/")
    return pick(rnd, [
      ["/pricing", 30],
      ["/features", 18],
      ["/docs", 14],
      ["/signup", 10],
      ["/blog", 6],
      ["/login", 8],
      ["/integrations", 5],
      ["/about", 3],
      ["/changelog", 3],
      ["/features/deployments", 3],
    ])
  if (page === "/pricing")
    return pick(rnd, [
      ["/signup", 40],
      ["/features", 14],
      ["/docs", 8],
      ["/contact", 6],
      ["/security", 5],
      ["/", 6],
    ])
  if (page.startsWith("/features"))
    return pick(rnd, [
      ["/pricing", 30],
      ["/signup", 12],
      ["/features/deployments", 8],
      ["/features/databases", 8],
      ["/features/storage", 5],
      ["/features/analytics", 6],
      ["/features/edge-functions", 5],
      ["/docs", 8],
      ["/integrations", 4],
    ])
  if (page.startsWith("/docs"))
    return pick(rnd, [
      ["/docs/getting-started", 14],
      ["/docs/cli", 12],
      ["/docs/deployments", 10],
      ["/docs/databases", 9],
      ["/docs/storage", 6],
      ["/docs/api", 9],
      ["/docs/sdk/typescript", 8],
      ["/docs/sdk/go", 4],
      ["/docs/sdk/python", 5],
      ["/pricing", 5],
      ["/signup", 4],
    ])
  if (page.startsWith("/blog"))
    return pick(rnd, [
      ["/", 20],
      ["/pricing", 18],
      ["/blog", 14],
      ["/signup", 8],
      ["/features", 8],
      ["/blog/zero-downtime-deploys", 5],
      ["/blog/edge-caching-explained", 4],
    ])
  if (page.startsWith("/integrations"))
    return pick(rnd, [
      ["/integrations/github", 10],
      ["/integrations/gitlab", 5],
      ["/integrations/slack", 5],
      ["/pricing", 8],
      ["/docs", 6],
    ])
  if (page === "/login")
    return pick(rnd, [
      ["/status", 1],
      ["/docs", 2],
      ["/changelog", 2],
    ])
  return pick(rnd, [
    ["/", 4],
    ["/pricing", 4],
    ["/careers", 1],
    ["/about", 1],
    ["/legal/privacy", 1],
    ["/legal/terms", 1],
  ])
}

/** The entry page of an organic visit by referrer. */
function entryPage(rnd: () => number, referrer: string, returning: boolean) {
  if (!referrer)
    return returning
      ? pick(rnd, [
          ["/login", 5],
          ["/", 4],
          ["/docs", 3],
          ["/changelog", 1],
          ["/status", 1],
        ])
      : pick(rnd, [
          ["/", 8],
          ["/pricing", 2],
          ["/docs", 1],
        ])
  if (
    [
      "google.com",
      "duckduckgo.com",
      "bing.com",
      "ecosia.org",
      "chatgpt.com",
      "perplexity.ai",
    ].includes(referrer)
  )
    return pick(rnd, [
      ["/", 18],
      ["/docs/getting-started", 8],
      ["/docs/cli", 6],
      ["/docs/databases", 5],
      ["/docs/api", 4],
      ["/pricing", 8],
      ["/blog/zero-downtime-deploys", 6],
      ["/blog/edge-caching-explained", 5],
      ["/blog/postgres-branching", 4],
      ["/features/databases", 4],
      ["/features/edge-functions", 3],
      ["/docs/sdk/typescript", 3],
      ["/docs/sdk/python", 2],
      ["/security", 1],
      ["/legal/privacy", 1],
      ["/careers", 1],
    ])
  if (referrer === "github.com")
    return pick(rnd, [
      ["/docs/cli", 5],
      ["/integrations/github", 4],
      ["/docs/sdk/go", 2],
      ["/", 3],
    ])
  if (referrer === "stackoverflow.com")
    return pick(rnd, [
      ["/docs/api", 3],
      ["/docs/databases", 2],
      ["/docs/sdk/typescript", 2],
    ])
  if (referrer === "linkedin.com")
    return pick(rnd, [
      ["/careers", 3],
      ["/about", 1],
      ["/blog", 2],
    ])
  return pick(rnd, [
    ["/", 6],
    ["/blog", 3],
    ["/blog/launch-week", 1],
    ["/blog/privacy-first-analytics", 2],
    ["/pricing", 2],
  ])
}

/* -------------------------------------------------------------------------------------------------
 * Visits
 * -----------------------------------------------------------------------------------------------*/

interface Visitor {
  id: number
  country: string
  region: string
  city: string
  language: string
  device: "desktop" | "mobile" | "tablet"
  browser: string
  os: string
  screen: string
  /** First visit, epoch ms. */
  first: number
}

interface VisitEvent {
  name: string
  /** Seconds after the visit started. */
  offset: number
  props: Record<string, string>
}

/** One anonymous visit. */
export interface Visit {
  visitor: Visitor
  start: number
  referrer: string
  utm: [string, string, string] | null
  pages: string[]
  /** Seconds after the start each page was viewed. */
  offsets: number[]
  events: VisitEvent[]
  duration: number
}

function newVisitor(rnd: () => number, id: number, at: number): Visitor {
  const country = pick(
    rnd,
    COUNTRIES.map((c) => [c, c.weight] as const)
  )
  const [region, cities] =
    country.regions[Math.floor(rnd() * country.regions.length)]
  const device = pick(rnd, DEVICES)
  return {
    id,
    country: country.code,
    region,
    city: cities[Math.floor(rnd() * cities.length)],
    language: rnd() < 0.72 ? country.language : "en-US",
    device,
    browser: pick(rnd, BROWSERS[device]),
    os: pick(rnd, SYSTEMS[device]),
    screen: pick(rnd, SCREENS[device]),
    first: at,
  }
}

/** Visits per day before seasonality: slow growth over the half year. */
const base = (day: number) => 150 + day * 0.45

/** Weekday factor (developers work on weekdays). */
const weekday = (day: number) => {
  const dow = new Date(FIRST_DAY + day * DAY).getUTCDay()
  return dow === 0 ? 0.55 : dow === 6 ? 0.62 : dow === 1 ? 1.05 : 1
}

/** UTC hour weights: Europe in the morning, the Americas in the afternoon. */
const HOURS: Weighted<number> = Array.from(
  { length: 24 },
  (_, h) =>
    [
      h,
      0.25 +
        Math.exp(-((h - 10) ** 2) / 10) +
        1.1 * Math.exp(-((h - 16) ** 2) / 12),
    ] as const
)

function generate() {
  const rnd = mulberry32(20261130)
  const visitors: Visitor[] = []
  const visits: Visit[] = []
  for (let day = 0; day < DAYS; day++) {
    const campaigns = CAMPAIGNS.filter(
      (c) => c.day === day || c.day === day - 1
    )
    const boost = campaigns.reduce(
      (b, c) => b + (c.day === day ? c.boost - 1 : (c.boost - 1) * 0.35),
      1
    )
    const noise = 0.88 + rnd() * 0.24
    let count = Math.round(base(day) * weekday(day) * noise * boost)
    if (day === DAYS - 1) count = Math.round((count * 14) / 24) // today until 14:00
    for (let i = 0; i < count; i++) {
      const hour = pick(rnd, HOURS)
      const start =
        FIRST_DAY + day * DAY + hour * HOUR + Math.floor(rnd() * HOUR)
      if (start > NOW) continue
      // A campaign visit, a returning visitor or a new one.
      const campaign =
        campaigns.length && rnd() < (boost - 1) / boost
          ? campaigns[Math.floor(rnd() * campaigns.length)]
          : undefined
      const returning = !campaign && visitors.length > 50 && rnd() < 0.32
      let visitor: Visitor
      if (returning) {
        // Recent visitors come back more often.
        const back = Math.floor(visitors.length * (1 - Math.pow(rnd(), 0.35)))
        visitor = visitors[Math.max(0, visitors.length - 1 - back)]
      } else {
        visitor = newVisitor(rnd, visitors.length + 1, start)
        visitors.push(visitor)
      }
      const referrer = campaign
        ? (campaign.referrer ?? "")
        : returning && rnd() < 0.6
          ? ""
          : pick(rnd, REFERRERS)
      const utm = campaign?.utm ?? null
      const pages = [
        campaign ? campaign.entry : entryPage(rnd, referrer, returning),
      ]
      const offsets = [0]
      const events: VisitEvent[] = []
      let t = 0
      for (let depth = 0; depth < 9; depth++) {
        const page = pages[pages.length - 1]
        // Events on the current page.
        if (page === "/pricing" && rnd() < 0.3)
          events.push({
            name: "pricing_toggle",
            offset: t + 8,
            props: { billing: rnd() < 0.62 ? "yearly" : "monthly" },
          })
        if (page.startsWith("/docs") && rnd() < 0.22)
          events.push({
            name: "docs_search",
            offset: t + 5,
            props: { section: page.split("/")[2] ?? "home" },
          })
        if (page === "/docs/cli" && rnd() < 0.35)
          events.push({
            name: "download",
            offset: t + 20,
            props: {
              file: pick(rnd, [
                ["opngw-darwin-arm64", 5],
                ["opngw-linux-amd64", 4],
                ["opngw-windows-amd64.exe", 2],
                ["opngw-linux-arm64", 1],
              ]),
            },
          })
        if (page.startsWith("/integrations/") && rnd() < 0.3)
          events.push({
            name: "outbound_click",
            offset: t + 12,
            props: { url: `${page.split("/")[2]}.com` },
          })
        if (page === "/signup/verify") {
          events.push({
            name: "signup",
            offset: t + 2,
            props: {
              plan: pick(rnd, [
                ["free", 6],
                ["pro", 3],
                ["team", 1],
              ]),
              method: pick(rnd, [
                ["github", 5],
                ["email", 4],
                ["google", 3],
              ]),
            },
          })
        }
        if (page === "/onboarding" && rnd() < 0.42)
          events.push({
            name: "trial_started",
            offset: t + 40,
            props: {
              plan: pick(rnd, [
                ["pro", 3],
                ["team", 1],
              ]),
            },
          })
        const next = nextPage(rnd, page, depth)
        if (!next) break
        t += Math.round(
          6 +
            Math.pow(rnd(), 2) *
              (page.startsWith("/docs") || page.startsWith("/blog") ? 260 : 110)
        )
        pages.push(next)
        offsets.push(t)
      }
      const duration =
        pages.length > 1 ? t + Math.round(rnd() * 30) : events.length ? 30 : 0
      visits.push({
        visitor,
        start,
        referrer,
        utm,
        pages,
        offsets,
        events,
        duration,
      })
    }
  }
  visits.sort((a, b) => a.start - b.start)
  return visits
}

/** All visits of the 180 generated days, oldest first. */
export const VISITS = generate()

/** The values of a visit for a dimension (many for pages and events). */
export function visitValues(v: Visit, dimension: string): readonly string[] {
  switch (dimension) {
    case "page":
      return v.pages
    case "entry":
      return [v.pages[0]]
    case "exit":
      return [v.pages[v.pages.length - 1]]
    case "referrer":
      return [v.referrer]
    case "utm_source":
      return v.utm ? [v.utm[0]] : []
    case "utm_medium":
      return v.utm ? [v.utm[1]] : []
    case "utm_campaign":
      return v.utm ? [v.utm[2]] : []
    case "country":
      return [v.visitor.country]
    case "region":
      return [v.visitor.region]
    case "city":
      return [v.visitor.city]
    case "browser":
      return [v.visitor.browser]
    case "os":
      return [v.visitor.os]
    case "device":
      return [v.visitor.device]
    case "screen":
      return [v.visitor.screen]
    case "language":
      return [v.visitor.language]
    case "event":
      return v.events.map((e) => e.name)
    default:
      return []
  }
}

/* -------------------------------------------------------------------------------------------------
 * Queries, as an analytics API would answer them
 * -----------------------------------------------------------------------------------------------*/

/** The time ranges of the examples. */
export const RANGES = [
  { value: "24h", label: "24h", ms: DAY },
  { value: "7d", label: "7d", ms: 7 * DAY },
  { value: "30d", label: "30d", ms: 30 * DAY },
  { value: "90d", label: "90d", ms: 90 * DAY },
]

/** The granularities that make sense for a range. */
export const GRANULARITIES: Record<string, AnalyticsGranularity[]> = {
  "24h": ["hour"],
  "7d": ["hour", "day"],
  "30d": ["day", "week"],
  "90d": ["day", "week"],
}

export const DEFAULT_GRANULARITY: Record<string, AnalyticsGranularity> = {
  "24h": "hour",
  "7d": "day",
  "30d": "day",
  "90d": "week",
}

/** "previous 30 days" for the overview hint. */
export const PREVIOUS_LABEL: Record<string, string> = {
  "24h": "previous 24 hours",
  "7d": "previous 7 days",
  "30d": "previous 30 days",
  "90d": "previous 90 days",
}

function rangeOf(range: string) {
  const ms = RANGES.find((r) => r.value === range)?.ms ?? 30 * DAY
  const to = range === "24h" ? NOW : TODAY + DAY
  return { from: to - ms, to, ms }
}

/** First index with `start >= at` (the visits are sorted). */
function lowerBound(at: number) {
  let lo = 0
  let hi = VISITS.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (VISITS[mid].start < at) lo = mid + 1
    else hi = mid
  }
  return lo
}

function visitsBetween(from: number, to: number, filters: AnalyticsFilter[]) {
  const out: Visit[] = []
  for (let i = lowerBound(from); i < VISITS.length; i++) {
    const v = VISITS[i]
    if (v.start >= to) break
    if (
      filters.length === 0 ||
      matchesFilters(filters, (d) => visitValues(v, d))
    )
      out.push(v)
  }
  return out
}

const isBounce = (v: Visit) => v.pages.length === 1 && v.events.length === 0

function summarize(visits: Visit[]) {
  const visitors = new Set<number>()
  let pageviews = 0
  let bounces = 0
  let duration = 0
  for (const v of visits) {
    visitors.add(v.visitor.id)
    pageviews += v.pages.length
    if (isBounce(v)) bounces++
    duration += v.duration
  }
  const n = visits.length
  return {
    visitors: visitors.size,
    visits: n,
    pageviews,
    bounceRate: n ? bounces / n : 0,
    visitDuration: n ? duration / n : 0,
  }
}

/** The start of the bucket an instant falls into. */
function bucketStart(at: number, granularity: AnalyticsGranularity) {
  if (granularity === "hour") return Math.floor(at / HOUR) * HOUR
  const day = Math.floor(at / DAY) * DAY
  if (granularity === "day") return day
  const dow = (new Date(day).getUTCDay() + 6) % 7 // Monday = 0
  return day - dow * DAY
}

const DIMENSION_LABELS: Record<string, string> = {
  page: "Pages",
  entry: "Entry",
  exit: "Exit",
  referrer: "Referrers",
  utm_source: "Source",
  utm_medium: "Medium",
  utm_campaign: "Campaign",
  country: "Countries",
  region: "Regions",
  city: "Cities",
  language: "Languages",
  browser: "Browsers",
  os: "OS",
  device: "Devices",
  screen: "Screens",
  event: "Events",
}

/** The tab groups of the dashboard's breakdown cards. */
export const BREAKDOWN_GROUPS = {
  pages: ["page", "entry", "exit"],
  sources: ["referrer", "utm_source", "utm_medium", "utm_campaign"],
  locations: ["country", "region", "city", "language"],
  devices: ["browser", "os", "device", "screen"],
  events: ["event"],
} as const

const DEVICE_NAMES: Record<string, string> = {
  desktop: "Desktop",
  mobile: "Mobile",
  tablet: "Tablet",
}

/** Display text of a value, e.g. a country name with flag. */
export function valueLabel(dimension: string, value: string) {
  if (dimension === "country")
    return `${flagEmoji(value)} ${countryName(value)}`
  if (dimension === "device") return DEVICE_NAMES[value] ?? value
  if (dimension === "referrer" && value === "") return "Direct / none"
  return value
}

function breakdown(visits: Visit[], dimension: string): BreakdownTab {
  const uniques = new Map<string, Set<number>>()
  const totals = new Map<string, number>()
  for (const v of visits) {
    for (const value of visitValues(v, dimension)) {
      const set = uniques.get(value) ?? new Set<number>()
      set.add(v.visitor.id)
      uniques.set(value, set)
      totals.set(value, (totals.get(value) ?? 0) + 1)
    }
  }
  const all = new Set(visits.map((v) => v.visitor.id)).size
  const withViews = dimension === "page" || dimension === "event"
  return {
    dimension,
    label: DIMENSION_LABELS[dimension] ?? dimension,
    countLabel: "Visitors",
    secondaryLabel: withViews
      ? dimension === "page"
        ? "Views"
        : "Events"
      : undefined,
    total: dimension === "page" || dimension === "event" ? all : undefined,
    rows: [...uniques.entries()].map(([value, set]) => ({
      value,
      label:
        dimension === "country"
          ? countryName(value)
          : dimension === "device"
            ? DEVICE_NAMES[value]
            : undefined,
      count: set.size,
      secondary: withViews ? totals.get(value) : undefined,
    })),
  }
}

/** The goals of the site. */
export const GOALS: Pick<AnalyticsGoal, "key" | "label" | "kind" | "match">[] =
  [
    { key: "signup", label: "Sign up", kind: "event", match: "signup" },
    {
      key: "trial",
      label: "Start a trial",
      kind: "event",
      match: "trial_started",
    },
    { key: "pricing", label: "Visit pricing", kind: "page", match: "/pricing" },
    {
      key: "download",
      label: "Download the CLI",
      kind: "event",
      match: "download",
    },
    {
      key: "integration",
      label: "Open an integration",
      kind: "event",
      match: "outbound_click",
    },
  ]

function goalsOf(visits: Visit[], previous: Visit[]) {
  const reached = (v: Visit, g: (typeof GOALS)[number]) =>
    g.kind === "page"
      ? v.pages.includes(g.match)
      : v.events.some((e) => e.name === g.match)
  const count = (list: Visit[], g: (typeof GOALS)[number]) => {
    const who = new Set<number>()
    let completions = 0
    for (const v of list) {
      if (!reached(v, g)) continue
      who.add(v.visitor.id)
      completions +=
        g.kind === "page"
          ? v.pages.filter((p) => p === g.match).length
          : v.events.filter((e) => e.name === g.match).length
    }
    return { visitors: who.size, completions }
  }
  const total = new Set(visits.map((v) => v.visitor.id)).size
  const prevTotal = new Set(previous.map((v) => v.visitor.id)).size
  const goals: AnalyticsGoal[] = GOALS.map((g) => {
    const now = count(visits, g)
    const before = count(previous, g)
    return {
      ...g,
      ...now,
      previousRate: prevTotal ? before.visitors / prevTotal : undefined,
    }
  })
  const properties: Record<string, EventProperty[]> = {}
  for (const g of GOALS) {
    if (g.kind !== "event") continue
    const byName = new Map<string, Map<string, number>>()
    for (const v of visits)
      for (const e of v.events) {
        if (e.name !== g.match) continue
        for (const [k, value] of Object.entries(e.props)) {
          const m = byName.get(k) ?? new Map<string, number>()
          m.set(value, (m.get(value) ?? 0) + 1)
          byName.set(k, m)
        }
      }
    properties[g.key] = [...byName.entries()].map(([name, m]) => ({
      name,
      values: [...m.entries()].map(([value, count]) => ({ value, count })),
    }))
  }
  return { goals, properties, totalVisitors: total }
}

/** Everything the dashboard shows for a range, filters and granularity. */
export function queryAnalytics({
  range,
  filters,
  granularity,
}: {
  range: string
  filters: AnalyticsFilter[]
  granularity: AnalyticsGranularity
}) {
  const { from, to, ms } = rangeOf(range)
  const current = visitsBetween(from, to, filters)
  const previous = visitsBetween(from - ms, from, filters)
  const now = summarize(current)
  const before = summarize(previous)

  // Chart buckets and the comparison period shifted onto them.
  const step =
    granularity === "hour" ? HOUR : granularity === "day" ? DAY : 7 * DAY
  const starts: number[] = []
  for (let at = bucketStart(from, granularity); at < to; at += step)
    starts.push(at)
  const index = new Map(starts.map((at, i) => [at, i]))
  const cur = starts.map(() => [] as Visit[])
  const prev = starts.map(() => [] as Visit[])
  for (const v of current)
    cur[index.get(bucketStart(v.start, granularity)) ?? 0]?.push(v)
  for (const v of previous) {
    const i = index.get(bucketStart(v.start + ms, granularity))
    if (i !== undefined) prev[i].push(v)
  }
  const sums = cur.map(summarize)
  const prevSums = prev.map(summarize)
  const chart: AnalyticsChartPoint[] = starts.map((at, i) => ({
    at,
    visitors: sums[i].visitors,
    pageviews: sums[i].pageviews,
    previousVisitors: prevSums[i].visitors,
    previousPageviews: prevSums[i].pageviews,
  }))

  const metrics: AnalyticsMetric[] = [
    {
      key: "visitors",
      value: now.visitors,
      previous: before.visitors,
      points: sums.map((s) => s.visitors),
    },
    {
      key: "visits",
      value: now.visits,
      previous: before.visits,
      points: sums.map((s) => s.visits),
    },
    {
      key: "pageviews",
      value: now.pageviews,
      previous: before.pageviews,
      points: sums.map((s) => s.pageviews),
    },
    {
      key: "bounceRate",
      kind: "rate",
      goodDirection: "down",
      value: now.bounceRate,
      previous: before.bounceRate,
      points: sums.map((s) => s.bounceRate),
    },
    {
      key: "visitDuration",
      kind: "duration",
      value: now.visitDuration,
      previous: before.visitDuration,
      points: sums.map((s) => s.visitDuration),
    },
  ]

  const tabs = Object.fromEntries(
    Object.entries(BREAKDOWN_GROUPS).map(([group, dims]) => [
      group,
      dims.map((d) => breakdown(current, d)),
    ])
  ) as Record<keyof typeof BREAKDOWN_GROUPS, BreakdownTab[]>

  const countries: WorldMapDatum[] = tabs.locations[0].rows.map((r) => ({
    country: r.value,
    value: r.count,
  }))

  return {
    metrics,
    chart,
    tabs,
    countries,
    ...goalsOf(current, previous),
    annotations: ANNOTATIONS.filter((a) => a.at >= from && a.at < to),
    visits: current,
  }
}

/** Suggestions for the filter bar's value field. */
export function suggestionsFor(dimension: string) {
  const counts = new Map<string, number>()
  for (let i = Math.max(0, VISITS.length - 6000); i < VISITS.length; i++)
    for (const value of visitValues(VISITS[i], dimension))
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([value]) => value)
}

/* -------------------------------------------------------------------------------------------------
 * Funnels, journeys, retention
 * -----------------------------------------------------------------------------------------------*/

/** The default funnel: home → pricing → sign-up page → the signup event. */
export const FUNNEL_STEPS: FunnelDefinitionStep[] = [
  { key: "home", kind: "page", match: "/" },
  { key: "pricing", kind: "page", match: "/pricing" },
  { key: "signup-page", kind: "page", match: "/signup" },
  { key: "signup", kind: "event", match: "signup", label: "signup (event)" },
  {
    key: "trial",
    kind: "event",
    match: "trial_started",
    label: "trial_started (event)",
  },
]

const median = (values: number[]) => {
  if (!values.length) return undefined
  const s = [...values].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

/** Visitors through each step, in order within one visit, and the median time between steps. */
export function funnelResults(
  steps: FunnelDefinitionStep[],
  visits: Visit[]
): FunnelStepResult[] {
  const reached = steps.map(() => new Set<number>())
  const times = steps.map(() => [] as number[])
  for (const v of visits) {
    // Each step's first match after the previous one, as an offset in seconds.
    let at = -1
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i]
      const found =
        s.kind === "page"
          ? v.offsets.find((o, p) => o > at && v.pages[p] === s.match)
          : v.events.find((e) => e.offset > at && e.name === s.match)?.offset
      if (found === undefined) break
      reached[i].add(v.visitor.id)
      if (i > 0) times[i].push(found - at)
      at = found
    }
  }
  return steps.map((s, i) => ({
    key: s.key,
    visitors: reached[i].size,
    medianSeconds: median(times[i]),
  }))
}

/** Page sequences of the visits, aggregated, for the journey chart. */
export function journeyPaths(visits: Visit[], depth = 5): JourneyPath[] {
  const counts = new Map<string, number>()
  for (const v of visits) {
    const key = v.pages.slice(0, depth).join("\u0001")
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts.entries()].map(([key, count]) => ({
    steps: key.split("\u0001"),
    count,
  }))
}

/** Weekly or monthly cohorts of first visits, with the share that came back in later periods. */
export function retentionCohorts(
  period: RetentionPeriod,
  filters: AnalyticsFilter[]
): RetentionCohort[] {
  const startOf = (at: number) => {
    if (period === "week") return bucketStart(at, "week")
    const d = new Date(at)
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)
  }
  const indexOf = (cohort: number, at: number) => {
    if (period === "week") return Math.round((startOf(at) - cohort) / (7 * DAY))
    const a = new Date(cohort)
    const b = new Date(at)
    return (
      (b.getUTCFullYear() - a.getUTCFullYear()) * 12 +
      b.getUTCMonth() -
      a.getUTCMonth()
    )
  }
  const firstFrom =
    period === "week" ? TODAY - 12 * 7 * DAY : Date.UTC(2026, 5, 1)
  const visits = visitsBetween(FIRST_DAY, NOW, filters)
  const cohorts = new Map<
    number,
    { members: Set<number>; back: Map<number, Set<number>> }
  >()
  const cohortOf = new Map<number, number>()
  for (const v of visits) {
    const id = v.visitor.id
    if (!cohortOf.has(id)) {
      const c = startOf(v.visitor.first)
      if (c < startOf(firstFrom)) {
        cohortOf.set(id, -1)
        continue
      }
      cohortOf.set(id, c)
      const entry = cohorts.get(c) ?? { members: new Set(), back: new Map() }
      entry.members.add(id)
      cohorts.set(c, entry)
    }
    const c = cohortOf.get(id)!
    if (c < 0) continue
    const n = indexOf(c, v.start)
    if (n < 1) continue
    const entry = cohorts.get(c)!
    const set = entry.back.get(n) ?? new Set<number>()
    set.add(id)
    entry.back.set(n, set)
  }
  // The running period is incomplete: no cohort of it, no column for it.
  const current = startOf(NOW)
  return [...cohorts.entries()]
    .filter(([start]) => start < current)
    .sort((a, b) => a[0] - b[0])
    .map(([start, { members, back }]) => {
      const periods = indexOf(start, current) - 1
      return {
        start,
        size: members.size,
        retained: Array.from(
          { length: periods },
          (_, i) => back.get(i + 1)?.size ?? 0
        ),
      }
    })
}

/* -------------------------------------------------------------------------------------------------
 * Realtime
 * -----------------------------------------------------------------------------------------------*/

function realtimeHit(rnd: () => number, n: number, at: number): RealtimeVisit {
  const country = pick(
    rnd,
    COUNTRIES.map((c) => [c.code, c.weight] as const)
  )
  const device = pick(rnd, DEVICES)
  const event =
    rnd() < 0.12
      ? pick(rnd, [
          ["docs_search", 3],
          ["pricing_toggle", 2],
          ["signup", 1],
          ["download", 1],
        ])
      : undefined
  const page =
    event === "pricing_toggle"
      ? "/pricing"
      : event === "signup"
        ? "/signup/verify"
        : event === "download"
          ? "/docs/cli"
          : event === "docs_search"
            ? "/docs"
            : pick(rnd, [
                ["/", 10],
                ["/pricing", 6],
                ["/docs/getting-started", 4],
                ["/blog/postgres-branching", 5],
                ["/docs/cli", 3],
                ["/features", 3],
                ["/signup", 2],
                ["/changelog", 2],
                ["/docs/api", 2],
                ["/login", 3],
              ])
  return {
    id: `hit-${n}`,
    at,
    page,
    referrer: pick(rnd, REFERRERS) || undefined,
    country,
    device,
    browser: pick(rnd, BROWSERS[device]),
    event,
    session: `s${Math.floor(rnd() * 70)}`,
  }
}

/** The hits of the last 30 minutes before `NOW`. */
export const REALTIME_VISITS: RealtimeVisit[] = (() => {
  const rnd = mulberry32(42)
  const out: RealtimeVisit[] = []
  let at = NOW - 30 * MINUTE
  let n = 0
  while (at < NOW) {
    at += Math.round(4_000 + rnd() * 18_000)
    if (at <= NOW) out.push(realtimeHit(rnd, n++, at))
  }
  return out
})()

let clockStart: number | undefined
/** The examples' clock: `NOW` when the page loaded, then running in real time. */
export function realtimeClock() {
  clockStart ??= Date.now()
  return NOW + (Date.now() - clockStart)
}

/** A fake stream: a new hit every one to four seconds. */
export function subscribeRealtime(push: (visit: RealtimeVisit) => void) {
  const rnd = mulberry32(7 + Math.floor(Math.random() * 1000))
  let n = 0
  let timer: ReturnType<typeof setTimeout>
  const next = () => {
    timer = setTimeout(
      () => {
        push(
          realtimeHit(
            rnd,
            n++ + 100_000 + Math.floor(Math.random() * 1e6),
            realtimeClock()
          )
        )
        next()
      },
      1_000 + rnd() * 3_000
    )
  }
  next()
  return () => clearTimeout(timer)
}

/** Current visitors as the overview's "live now". */
export const LIVE_NOW = new Set(
  REALTIME_VISITS.filter((v) => v.at > NOW - 5 * MINUTE).map((v) => v.session)
).size

/* -------------------------------------------------------------------------------------------------
 * Sites and settings
 * -----------------------------------------------------------------------------------------------*/

export const SITES: AnalyticsSite[] = [
  { id: "acme-cloud", name: "Acme Cloud", domain: "acme.dev", live: LIVE_NOW },
  { id: "acme-docs", name: "Acme Docs", domain: "docs.acme.dev", live: 12 },
  { id: "acme-status", domain: "status.acme.dev", live: 3 },
  {
    id: "acme-blog",
    name: "Engineering blog",
    domain: "blog.acme.dev",
    live: 0,
  },
  { id: "acme-shop", name: "Merch shop", domain: "shop.acme.dev", live: 1 },
]

const FAVICON_COLORS = [
  "#6366f1",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
]

/**
 * A local stand-in for a favicon service: a coloured square with the domain's first letter, so the
 * examples fetch nothing. In an application, point this at your own favicon proxy.
 */
export function mockFavicon(domain: string) {
  if (!domain) return undefined
  let h = 0
  for (const c of domain) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const color = FAVICON_COLORS[h % FAVICON_COLORS.length]
  const letter = domain.replace(/^www\./, "")[0]?.toUpperCase() ?? "?"
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="${color}"/><text x="8" y="12" font-family="system-ui,sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const SITE_SETTINGS: SiteSettingsValue = {
  domain: "acme.dev",
  timezone: "UTC",
  publicShare: true,
  shareUrl: "https://analytics.acme.dev/share/k7Qe2LxN9a",
  team: [
    {
      id: "ada",
      name: "Ada Lovelace",
      email: "ada@acme.example",
      role: "admin",
    },
    {
      id: "grace",
      name: "Grace Hopper",
      email: "grace@acme.example",
      role: "viewer",
    },
    {
      id: "alan",
      name: "Alan Turing",
      email: "alan@acme.example",
      role: "viewer",
    },
  ],
  excludedIps: ["203.0.113.0/24", "2001:db8::/32"],
  excludedPaths: ["/admin/*", "/preview/*"],
  retentionDays: 365,
}

export const PROXY_EXAMPLE = `location /stats/ {
  proxy_pass https://analytics.acme.dev/;
  proxy_set_header Host analytics.acme.dev;
}`
