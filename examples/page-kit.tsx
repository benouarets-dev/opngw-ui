// Deterministic example data of the page-kit items and blocks: the opngw console of the team
// "Acme" (changelog, status page, members, API keys, audit log, comments, usage). Fixed dates and
// no randomness, so server and client agree and screenshots are stable.

/** The fixed "now" of the examples: 5 December 2026, 12:00 UTC. */
export const NOW = Date.UTC(2026, 11, 5, 12)
export const LOCALE = "en"

const DAY = 86_400_000
const iso = (at: number) => new Date(at).toISOString()

/** A pseudo-random but fixed number in [0, 1) for index `i`. */
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

export const team = [
  {
    id: "u1",
    name: "Mara Lindqvist",
    email: "mara@acme.dev",
    role: "owner",
    lastActive: iso(NOW - 3_600_000),
  },
  {
    id: "u2",
    name: "Jonas Becker",
    email: "jonas@acme.dev",
    role: "admin",
    lastActive: iso(NOW - 2 * DAY),
  },
  {
    id: "u3",
    name: "Priya Nair",
    email: "priya@acme.dev",
    role: "developer",
    lastActive: iso(NOW - 5 * 3_600_000),
  },
  {
    id: "u4",
    name: "Tom Okafor",
    email: "tom@acme.dev",
    role: "developer",
    lastActive: iso(NOW - 9 * DAY),
  },
  {
    id: "u5",
    name: "Lea Schmidt",
    email: "lea@acme.dev",
    role: "viewer",
    lastActive: iso(NOW - 31 * DAY),
  },
] as const

export const pendingInvites = [
  {
    id: "i1",
    email: "sam@acme.dev",
    role: "developer",
    invitedBy: "Mara Lindqvist",
    sentAt: iso(NOW - 2 * DAY),
    expiresAt: iso(NOW + 5 * DAY),
  },
  {
    id: "i2",
    email: "contractor@studio.io",
    role: "viewer",
    invitedBy: "Jonas Becker",
    sentAt: iso(NOW - 8 * DAY),
    expiresAt: iso(NOW - DAY),
  },
]

export const roles = [
  {
    value: "owner",
    label: "Owner",
    description: "Everything, including billing and deleting the team.",
  },
  {
    value: "admin",
    label: "Admin",
    description: "Manage members, settings and all projects.",
  },
  {
    value: "developer",
    label: "Developer",
    description: "Deploy and configure projects.",
  },
  {
    value: "viewer",
    label: "Viewer",
    description: "Read-only access to projects and logs.",
  },
]

export const apiKeys = [
  {
    id: "k1",
    name: "CI deploys",
    prefix: "opngw_live_7Hq2",
    scopes: ["deploy", "read"],
    createdAt: iso(NOW - 120 * DAY),
    createdBy: "Mara Lindqvist",
    lastUsedAt: iso(NOW - 2 * 3_600_000),
    expiresAt: iso(NOW + 245 * DAY),
  },
  {
    id: "k2",
    name: "Metrics exporter",
    prefix: "opngw_live_c91X",
    scopes: ["read"],
    createdAt: iso(NOW - 64 * DAY),
    createdBy: "Priya Nair",
    lastUsedAt: iso(NOW - 6 * 60_000),
    expiresAt: null,
  },
  {
    id: "k3",
    name: "Old staging token",
    prefix: "opngw_test_Pz0d",
    scopes: ["deploy", "read", "admin"],
    createdAt: iso(NOW - 400 * DAY),
    createdBy: "Jonas Becker",
    lastUsedAt: null,
    expiresAt: iso(NOW - 10 * DAY),
  },
]

export const apiScopes = [
  { value: "read", label: "Read", description: "Projects, deployments, logs" },
  {
    value: "deploy",
    label: "Deploy",
    description: "Create deployments and rollbacks",
  },
  { value: "admin", label: "Admin", description: "Members, settings and keys" },
]

const actors = [
  "Mara Lindqvist",
  "Jonas Becker",
  "Priya Nair",
  "Tom Okafor",
  "ci-bot",
]
const actions = [
  ["deployment.create", "Created deployment", "api · production"],
  ["member.invite", "Invited member", "sam@acme.dev"],
  ["key.create", "Created API key", "Metrics exporter"],
  ["settings.update", "Changed setting", "Build command"],
  ["domain.add", "Added domain", "shop.acme.dev"],
  ["deployment.rollback", "Rolled back", "web · production"],
  ["key.revoke", "Revoked API key", "Old CI token"],
  ["member.role", "Changed role", "Tom Okafor → developer"],
  ["login", "Signed in", "Chrome on macOS"],
  ["env.update", "Updated variable", "DATABASE_URL"],
] as const

export const auditEvents = Array.from({ length: 48 }, (_, i) => {
  const a = actions[Math.floor(noise(i) * actions.length)]
  return {
    id: `ev_${(1000 + i).toString(36)}`,
    at: iso(NOW - i * 2.7 * 3_600_000 - noise(i + 3) * 3_000_000),
    actor: actors[Math.floor(noise(i + 7) * actors.length)],
    action: a[0],
    summary: a[1],
    target: a[2],
    ip: `203.0.113.${Math.floor(noise(i + 11) * 200) + 10}`,
    result: (i % 11 === 4 ? "failure" : "success") as "success" | "failure",
  }
})

export const changelog = [
  {
    id: "c1",
    version: "0.2.0",
    date: "2026-12-02",
    title: "Dashboards pro and a new page kit",
    body: "Pivot tables, a chart builder, cross-filtering and 17 new chart types. The page kit adds status pages, tours and onboarding.",
    tags: ["feature", "dashboards"],
  },
  {
    id: "c2",
    version: "0.1.9",
    date: "2026-11-21",
    title: "Faster cold starts",
    body: "Isolates now start in under 5 ms at the 95th percentile, down from 14 ms.",
    tags: ["improvement", "runtime"],
  },
  {
    id: "c3",
    version: "0.1.8",
    date: "2026-11-12",
    title: "Fixed log streaming over HTTP/2",
    body: "Long-running log tails no longer drop after 60 seconds behind some proxies.",
    tags: ["fix", "logs"],
  },
  {
    id: "c4",
    version: "0.1.7",
    date: "2026-10-30",
    title: "Database read replicas",
    body: "SQLite databases can now have read replicas in other regions, with session consistency.",
    tags: ["feature", "databases"],
  },
  {
    id: "c5",
    version: "0.1.6",
    date: "2026-10-14",
    title: "Removed the legacy v0 API",
    body: "The v0 endpoints announced as deprecated in July are gone. Use the v1 API.",
    tags: ["breaking", "api"],
  },
  {
    id: "c6",
    version: "0.1.5",
    date: "2026-09-29",
    title: "Usage alerts",
    body: "Get an email when a project reaches 80 % of a quota.",
    tags: ["improvement", "billing"],
  },
]

const day = (i: number) =>
  new Date(NOW - (89 - i) * DAY).toISOString().slice(0, 10)

const history = (
  seed: number,
  outages: number[] = [],
  degraded: number[] = []
) =>
  Array.from({ length: 90 }, (_, i) => ({
    date: day(i),
    status: (outages.includes(i)
      ? "down"
      : degraded.includes(i)
        ? "degraded"
        : "up") as "up" | "degraded" | "down",
    uptime: outages.includes(i)
      ? 0.94 + noise(seed + i) * 0.03
      : degraded.includes(i)
        ? 0.99
        : 1,
  }))

export const statusComponents = [
  {
    id: "api",
    name: "API",
    status: "operational" as const,
    days: history(1, [], [61]),
  },
  {
    id: "console",
    name: "Console",
    status: "operational" as const,
    days: history(2),
  },
  {
    id: "builds",
    name: "Builds",
    status: "degraded" as const,
    days: history(3, [40], [88, 89]),
    description: "Build queue and runners",
  },
  {
    id: "edge",
    name: "Edge network",
    status: "operational" as const,
    days: history(4, [], [12]),
  },
  {
    id: "databases",
    name: "Databases",
    status: "operational" as const,
    days: history(5, [73]),
  },
]

export const incidents = [
  {
    id: "inc1",
    title: "Slow builds in eu-central",
    impact: "minor" as const,
    status: "monitoring" as const,
    components: ["builds"],
    updates: [
      {
        at: iso(NOW - 40 * 60_000),
        status: "monitoring" as const,
        text: "A fix is rolled out; build times are back to normal. We keep watching.",
      },
      {
        at: iso(NOW - 2 * 3_600_000),
        status: "identified" as const,
        text: "A runner pool lost half its capacity after a kernel update.",
      },
      {
        at: iso(NOW - 3 * 3_600_000),
        status: "investigating" as const,
        text: "Builds in eu-central take longer than usual.",
      },
    ],
  },
  {
    id: "inc2",
    title: "Database connection errors",
    impact: "major" as const,
    status: "resolved" as const,
    components: ["databases"],
    updates: [
      {
        at: iso(NOW - 16 * DAY),
        status: "resolved" as const,
        text: "All databases are reachable again.",
      },
      {
        at: iso(NOW - 16 * DAY - 3_600_000),
        status: "investigating" as const,
        text: "Some databases reject new connections.",
      },
    ],
  },
]

export const maintenances = [
  {
    id: "m1",
    title: "Database storage upgrade",
    start: iso(NOW + 3 * DAY),
    end: iso(NOW + 3 * DAY + 2 * 3_600_000),
    components: ["databases"],
    description: "Writes may pause for up to 30 seconds per database.",
  },
]

export const helpArticles = [
  {
    id: "h1",
    title: "Deploy your first application",
    href: "#deploy",
    section: "Getting started",
  },
  {
    id: "h2",
    title: "Connect a custom domain",
    href: "#domains",
    section: "Getting started",
  },
  {
    id: "h3",
    title: "Environment variables and secrets",
    href: "#env",
    section: "Configuration",
  },
  {
    id: "h4",
    title: "Roll back a deployment",
    href: "#rollback",
    section: "Deployments",
  },
  {
    id: "h5",
    title: "Read logs from the CLI",
    href: "#logs",
    section: "Observability",
  },
  { id: "h6", title: "Invite your team", href: "#team", section: "Teams" },
  {
    id: "h7",
    title: "Understand your invoice",
    href: "#invoice",
    section: "Billing",
  },
]

export const comments = [
  {
    id: "m1",
    author: { name: "Priya Nair", email: "priya@acme.dev" },
    at: iso(NOW - 5 * 3_600_000),
    body: "The p95 jumped after the 14:00 deploy. @Jonas Becker can you check the new cache config?",
    reactions: [
      { emoji: "👀", count: 2, mine: true },
      { emoji: "👍", count: 1, mine: false },
    ],
    replies: [
      {
        id: "m2",
        author: { name: "Jonas Becker", email: "jonas@acme.dev" },
        at: iso(NOW - 4 * 3_600_000),
        body: "Found it: the TTL was 0. Fixed in #482.",
        reactions: [{ emoji: "🎉", count: 3, mine: false }],
        replies: [],
      },
    ],
  },
  {
    id: "m3",
    author: { name: "Mara Lindqvist", email: "mara@acme.dev" },
    at: iso(NOW - 50 * 60_000),
    body: "Let's add an alert on p95 > 400 ms for this route.",
    reactions: [],
    replies: [],
  },
]

export const plans = [
  {
    id: "hobby",
    name: "Hobby",
    description: "For side projects",
    price: { monthly: "€0", yearly: "€0" },
    unit: "per month",
    features: ["1 project", "100k requests", "Community support"],
  },
  {
    id: "pro",
    name: "Pro",
    description: "For growing teams",
    price: { monthly: "€20", yearly: "€200" },
    unit: "per seat / month",
    features: ["Unlimited projects", "10M requests", "Email support"],
    badge: "Popular",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large organisations",
    price: { monthly: "Custom" },
    features: ["SSO and SCIM", "99.99 % SLA", "Dedicated support"],
    contactHref: "#sales",
  },
]

export const comparison = [
  {
    group: "Usage",
    rows: [
      {
        label: "Projects",
        values: { hobby: "1", pro: "Unlimited", enterprise: "Unlimited" },
      },
      {
        label: "Requests / month",
        values: { hobby: "100k", pro: "10M", enterprise: "Custom" },
      },
      {
        label: "Build minutes",
        values: { hobby: "100", pro: "6,000", enterprise: "Custom" },
      },
    ],
  },
  {
    group: "Features",
    rows: [
      {
        label: "Preview deployments",
        values: { hobby: true, pro: true, enterprise: true },
      },
      {
        label: "Read replicas",
        values: { hobby: false, pro: true, enterprise: true },
      },
      {
        label: "Audit log",
        values: { hobby: false, pro: "30 days", enterprise: "1 year" },
        hint: "How long events are kept",
      },
    ],
  },
  {
    group: "Security & support",
    rows: [
      {
        label: "SSO / SAML",
        values: { hobby: false, pro: false, enterprise: true },
      },
      {
        label: "Support",
        values: { hobby: "Community", pro: "Email", enterprise: "Dedicated" },
      },
      {
        label: "Uptime SLA",
        values: { hobby: false, pro: "99.9 %", enterprise: "99.99 %" },
      },
    ],
  },
]

export const usage = [
  {
    id: "requests",
    label: "Requests",
    used: 8_420_000,
    limit: 10_000_000,
    display: "8.4M of 10M",
    note: "Resets Jan 1",
  },
  {
    id: "bandwidth",
    label: "Bandwidth",
    used: 61,
    limit: 100,
    display: "61 GB of 100 GB",
  },
  {
    id: "builds",
    label: "Build minutes",
    used: 6_240,
    limit: 6_000,
    display: "6,240 of 6,000 min",
    note: "€0.01 per minute above",
  },
  {
    id: "storage",
    label: "Storage",
    used: 12.4,
    limit: 50,
    display: "12.4 GB of 50 GB",
  },
]

export const invoices = [
  {
    id: "INV-2026-011",
    date: "2026-11-01",
    amount: "€184.20",
    status: "paid" as const,
  },
  {
    id: "INV-2026-010",
    date: "2026-10-01",
    amount: "€162.00",
    status: "paid" as const,
  },
  {
    id: "INV-2026-009",
    date: "2026-09-01",
    amount: "€171.40",
    status: "paid" as const,
  },
  {
    id: "INV-2026-008",
    date: "2026-08-01",
    amount: "€140.00",
    status: "refunded" as const,
  },
]

export const onboardingSteps = [
  {
    id: "project",
    title: "Create a project",
    description: "Pick a template or import a repository.",
    done: true,
  },
  {
    id: "deploy",
    title: "Deploy it",
    description: "Push to main or run opngw deploy.",
    done: true,
  },
  {
    id: "domain",
    title: "Add a custom domain",
    description: "Point a CNAME to your project.",
    done: false,
  },
  {
    id: "team",
    title: "Invite your team",
    description: "Members get their own login.",
    done: false,
  },
  {
    id: "alerts",
    title: "Set up alerts",
    description: "Get notified on errors and usage.",
    done: false,
  },
]

export const settingsSections = [
  { id: "general", label: "General", group: "Project" },
  { id: "domains", label: "Domains", group: "Project" },
  { id: "environment", label: "Environment", group: "Project" },
  { id: "git", label: "Git", group: "Project" },
  { id: "members", label: "Members", group: "Team" },
  { id: "billing", label: "Billing", group: "Team" },
  { id: "security", label: "Security", group: "Team" },
  { id: "danger", label: "Danger zone", group: "Advanced" },
]

export const profile = {
  name: "Mara Lindqvist",
  email: "mara@acme.dev",
  username: "mara",
  bio: "Platform lead at Acme.",
  timezone: "Europe/Stockholm",
  language: "en",
  sessions: [
    {
      id: "s1",
      device: "Chrome on macOS",
      location: "Stockholm, SE",
      lastActive: iso(NOW - 60_000),
      current: true,
    },
    {
      id: "s2",
      device: "opngw CLI",
      location: "Stockholm, SE",
      lastActive: iso(NOW - 3 * 3_600_000),
      current: false,
    },
    {
      id: "s3",
      device: "Safari on iPhone",
      location: "Berlin, DE",
      lastActive: iso(NOW - 6 * DAY),
      current: false,
    },
  ],
}

export const projects = [
  {
    id: "p1",
    name: "api",
    description: "REST API on Workers",
    status: "ready" as const,
    region: "eu-central",
    updated: iso(NOW - 2 * 3_600_000),
  },
  {
    id: "p2",
    name: "web",
    description: "Next.js storefront",
    status: "building" as const,
    region: "eu-central",
    updated: iso(NOW - 4 * 60_000),
  },
  {
    id: "p3",
    name: "worker",
    description: "Queue consumer",
    status: "error" as const,
    region: "us-east",
    updated: iso(NOW - DAY),
  },
  {
    id: "p4",
    name: "docs",
    description: "Documentation site",
    status: "ready" as const,
    region: "eu-west",
    updated: iso(NOW - 3 * DAY),
  },
  {
    id: "p5",
    name: "admin",
    description: "Internal admin panel",
    status: "ready" as const,
    region: "eu-central",
    updated: iso(NOW - 9 * DAY),
  },
]
