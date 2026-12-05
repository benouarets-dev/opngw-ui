// Deterministic mock data of the agents examples and blocks: "Fernhill Labs", a fictional
// company that builds a meal-planning app and is run by 12 AI agents and 2 humans. Every name
// is made up, model names are invented and every domain ends in .example. The clock stands
// still at NOW, so server and browser render the same text.
import { SproutIcon } from "lucide-react"
import type * as React from "react"

import type { ActivityDay } from "@/components/opngw/activity-feed"
import type { AgentSummary } from "@/components/opngw/agent-avatar"
import { AgentAvatar } from "@/components/opngw/agent-avatar"
import type { BudgetScope } from "@/components/opngw/budget-meter"
import { SiteHeader } from "@/components/opngw/site-header"
import { MockLink } from "@/blocks/mock"

/** The fixed "now" of every agents example. */
export const NOW = "2026-12-05T10:30:00Z"

export const COMPANY = {
  id: "fernhill",
  name: "Fernhill Labs",
  mission:
    "Help 100,000 households plan a week of meals in five minutes by the end of 2027.",
}

/** A second, smaller company for switchers. */
export const COMPANIES = [
  { id: "fernhill", name: "Fernhill Labs", agents: 12 },
  { id: "tidewater", name: "Tidewater Print Co.", agents: 5 },
  { id: "sandbox", name: "Sandbox", agents: 2 },
]

const href = (id: string) => `/agents/${id}`

/** The two humans: the founder (the board) and an operator. */
export const HUMANS: AgentSummary[] = [
  {
    id: "mira",
    name: "Mira Okonkwo-Hale",
    kind: "human",
    role: "Founder · board",
    email: "mira@fernhill.example",
    status: "idle",
    href: href("mira"),
  },
  {
    id: "tobin",
    name: "Tobin Vasquez-Ure",
    kind: "human",
    role: "Operator",
    email: "tobin@fernhill.example",
    status: "idle",
    reportsTo: "mira",
    href: href("tobin"),
  },
]

/** The twelve agents, top of the hierarchy first. */
export const AGENTS: AgentSummary[] = [
  {
    id: "atlas",
    name: "Atlas",
    role: "Chief executive",
    color: 1,
    model: "orbit-large",
    status: "working",
    reportsTo: "mira",
    currentTask: {
      key: "FRN-12",
      title: "Q1 plan: weekly active households",
      href: "/tasks/FRN-12",
    },
    spend: 182.4,
    budget: 300,
    lastRunAt: "2026-12-05T10:00:00Z",
    nextRunAt: "2026-12-05T11:00:00Z",
  },
  {
    id: "ledger",
    name: "Ledger",
    role: "Chief financial officer",
    color: 2,
    model: "orbit-mini",
    status: "waiting",
    reportsTo: "atlas",
    currentTask: {
      key: "FRN-31",
      title: "Raise the marketing budget to €400",
      href: "/tasks/FRN-31",
    },
    spend: 41.2,
    budget: 120,
    lastRunAt: "2026-12-05T09:00:00Z",
    nextRunAt: "2026-12-05T13:00:00Z",
  },
  {
    id: "forge",
    name: "Forge",
    role: "Chief technology officer",
    color: 3,
    model: "orbit-large",
    status: "working",
    reportsTo: "atlas",
    currentTask: {
      key: "FRN-40",
      title: "Plan the shopping-list sync",
      href: "/tasks/FRN-40",
    },
    spend: 214.9,
    budget: 250,
    lastRunAt: "2026-12-05T10:15:00Z",
    nextRunAt: "2026-12-05T10:45:00Z",
  },
  {
    id: "beacon",
    name: "Beacon",
    role: "Chief marketing officer",
    color: 4,
    model: "orbit-large",
    status: "idle",
    reportsTo: "atlas",
    spend: 96.7,
    budget: 150,
    lastRunAt: "2026-12-05T08:00:00Z",
    nextRunAt: "2026-12-05T12:00:00Z",
  },
  {
    id: "pixel",
    name: "Pixel",
    role: "Frontend engineer",
    color: 5,
    model: "terra-coder",
    status: "working",
    reportsTo: "forge",
    currentTask: {
      key: "FRN-44",
      title: "Recipe card: swipe to swap a meal",
      href: "/tasks/FRN-44",
    },
    spend: 138.2,
    budget: 200,
    lastRunAt: "2026-12-05T10:20:00Z",
    nextRunAt: "2026-12-05T10:50:00Z",
  },
  {
    id: "rivet",
    name: "Rivet",
    role: "Backend engineer",
    color: 1,
    model: "terra-coder",
    status: "error",
    reportsTo: "forge",
    currentTask: {
      key: "FRN-46",
      title: "Shopping-list sync endpoint",
      href: "/tasks/FRN-46",
    },
    spend: 201.5,
    budget: 200,
    error: "Budget reached: hard stop at €200.00",
    lastRunAt: "2026-12-05T09:40:00Z",
  },
  {
    id: "sentinel",
    name: "Sentinel",
    role: "QA engineer",
    color: 2,
    model: "orbit-mini",
    status: "working",
    reportsTo: "forge",
    currentTask: {
      key: "FRN-47",
      title: "Regression run on the meal planner",
      href: "/tasks/FRN-47",
    },
    spend: 52.8,
    budget: 100,
    lastRunAt: "2026-12-05T10:25:00Z",
    nextRunAt: "2026-12-05T11:25:00Z",
  },
  {
    id: "harbor",
    name: "Harbor",
    role: "Platform engineer",
    color: 3,
    model: "orbit-mini",
    status: "waiting",
    reportsTo: "forge",
    currentTask: {
      key: "FRN-49",
      title: "Rotate the database credentials",
      href: "/tasks/FRN-49",
    },
    spend: 23.1,
    budget: 80,
    lastRunAt: "2026-12-05T10:05:00Z",
    nextRunAt: "2026-12-05T14:00:00Z",
  },
  {
    id: "quill",
    name: "Quill",
    role: "Content writer",
    color: 4,
    model: "orbit-mini",
    status: "working",
    reportsTo: "beacon",
    currentTask: {
      key: "FRN-52",
      title: "Blog: ten freezer-friendly dinners",
      href: "/tasks/FRN-52",
    },
    spend: 61.3,
    budget: 75,
    lastRunAt: "2026-12-05T10:10:00Z",
    nextRunAt: "2026-12-05T12:10:00Z",
  },
  {
    id: "echo",
    name: "Echo",
    role: "Social media manager",
    color: 5,
    model: "orbit-mini",
    status: "paused",
    reportsTo: "beacon",
    spend: 12.6,
    budget: 50,
    lastRunAt: "2026-12-04T17:00:00Z",
  },
  {
    id: "compass",
    name: "Compass",
    role: "Customer support",
    color: 1,
    model: "orbit-mini",
    status: "idle",
    reportsTo: "tobin",
    spend: 34.9,
    budget: 90,
    lastRunAt: "2026-12-05T10:00:00Z",
    nextRunAt: "2026-12-05T10:35:00Z",
  },
  {
    id: "tally",
    name: "Tally",
    role: "Bookkeeper",
    color: 2,
    model: "orbit-mini",
    status: "idle",
    reportsTo: "ledger",
    spend: 8.4,
    budget: 40,
    lastRunAt: "2026-12-05T06:00:00Z",
    nextRunAt: "2026-12-06T06:00:00Z",
  },
].map((a) => ({
  ...a,
  kind: "agent" as const,
  href: href(a.id),
})) as AgentSummary[]

/** Everyone in the company, humans first. */
export const PEOPLE: AgentSummary[] = [...HUMANS, ...AGENTS]

/** Looks up an agent or a human by id. */
export function who(id: string): AgentSummary {
  const found = PEOPLE.find((p) => p.id === id)
  if (!found) throw new Error(`Unknown agent ${id}`)
  return found
}

/** The models of the company with their price per million tokens (input, output). */
export const MODELS = [
  {
    id: "orbit-large",
    label: "orbit-large",
    note: "Best reasoning",
    input: 3,
    output: 15,
  },
  {
    id: "orbit-mini",
    label: "orbit-mini",
    note: "Fast and cheap",
    input: 0.25,
    output: 1.25,
  },
  {
    id: "terra-coder",
    label: "terra-coder",
    note: "Code and tools",
    input: 1.5,
    output: 6,
  },
]

const NAV = [
  { href: "/agents", label: "Dashboard" },
  { href: "/agents/org", label: "Org chart" },
  { href: "/agents/goals", label: "Goals" },
  { href: "/agents/approvals", label: "Approvals" },
]

/** The app frame of the agents blocks: a header with the company and the navigation. */
export function AgentsFrame({
  current,
  children,
}: {
  current: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <SproutIcon className="size-5 text-primary" /> {COMPANY.name}
          </>
        }
        nav={NAV.map((n) => ({ ...n, current: n.label === current }))}
        linkAs={MockLink}
        actions={<AgentAvatar agent={HUMANS[0]!} size="sm" />}
      />
      <main className="mx-auto flex w-full max-w-[96rem] min-w-0 flex-col gap-6 px-4 py-6">
        {children}
      </main>
    </div>
  )
}

/** Projects the spend is booked on. */
export const PROJECTS = [
  { id: "planner", label: "Meal planner v2" },
  { id: "sync", label: "Shopping-list sync" },
  { id: "growth", label: "Winter campaign" },
  { id: "ops", label: "Operations" },
]

/** Month-to-date spend per agent, model and project (deterministic). */
export const COSTS: {
  agent: string
  model: string
  project?: string
  cost: number
}[] = AGENTS.flatMap((a, i) => {
  const spend = a.spend ?? 0
  const project =
    a.reportsTo === "forge" || a.id === "forge"
      ? i % 2
        ? "sync"
        : "planner"
      : a.reportsTo === "beacon" || a.id === "beacon"
        ? "growth"
        : "ops"
  const main = a.model ?? "orbit-mini"
  const helper = main === "orbit-mini" ? "orbit-large" : "orbit-mini"
  const share = 0.7 + (i % 3) * 0.08
  return [
    {
      agent: a.id,
      model: main,
      project,
      cost: Math.round(spend * share * 100) / 100,
    },
    {
      agent: a.id,
      model: helper,
      project,
      cost: Math.round(spend * (1 - share) * 100) / 100,
    },
  ]
})

/** Monthly budgets by agent id. */
export const LIMITS: Record<string, number> = Object.fromEntries(
  AGENTS.map((a) => [a.id, a.budget ?? 0])
)

/** Budgets of the company, two projects and the agents closest to their limit. */
export const BUDGETS: BudgetScope[] = [
  {
    id: "company",
    label: COMPANY.name,
    kind: "Company",
    spend: AGENTS.reduce((s, a) => s + (a.spend ?? 0), 0),
    budget: 1800,
    forecast: 1690,
  },
  {
    id: "p-sync",
    label: "Shopping-list sync",
    kind: "Project",
    spend: 412.4,
    budget: 450,
    forecast: 610,
  },
  {
    id: "p-growth",
    label: "Winter campaign",
    kind: "Project",
    spend: 170.6,
    budget: 400,
    forecast: 330,
  },
  ...["rivet", "forge", "quill", "pixel"].map((id) => {
    const a = AGENTS.find((x) => x.id === id)!
    return {
      id: `a-${id}`,
      label: a.name,
      agent: a,
      kind: a.role,
      spend: a.spend ?? 0,
      budget: a.budget ?? 0,
      hardStop: id !== "quill",
      href: a.href,
    }
  }),
]

/** Tools and skills an agent may use. */
export const TOOLS = [
  {
    id: "repo-read",
    label: "Read repository",
    description: "Browse and search the code.",
    group: "Code",
  },
  {
    id: "repo-write",
    label: "Open pull requests",
    description: "Push branches and open pull requests.",
    group: "Code",
  },
  {
    id: "deploy",
    label: "Deploy to production",
    description: "Promote a build to the live app.",
    group: "Code",
    risky: true,
  },
  {
    id: "web",
    label: "Web search",
    description: "Search and read public pages.",
    group: "Research",
  },
  {
    id: "browser",
    label: "Browser",
    description: "Drive a headless browser for checks.",
    group: "Research",
  },
  {
    id: "mail",
    label: "Send e-mail",
    description: "Write to customers from support@.",
    group: "Communication",
    risky: true,
  },
  {
    id: "chat",
    label: "Team chat",
    description: "Post in the company channels.",
    group: "Communication",
  },
  {
    id: "spend",
    label: "Spend money",
    description: "Buy services with the company card.",
    group: "Money",
    risky: true,
  },
]

export const MODEL_OPTIONS = MODELS.map((m) => ({
  id: m.id,
  label: m.label,
  note: m.note,
  price: `€${m.input} / $${m.output} per 1M tokens`,
}))

/** The saved configuration of Pixel, the frontend engineer. */
export const PIXEL_CONFIG = {
  name: "Pixel",
  role: "Frontend engineer",
  instructions: `## Who you are
You build the Fernhill meal-planning app's web and mobile screens.

## How you work
- Pick the highest-priority task assigned to you.
- Write a short plan as a comment before you change code.
- Open a pull request per task and ask **Sentinel** for a review.

## Limits
- Never deploy; Harbor does that.
- Ask Forge before adding a dependency.`,
  model: "terra-coder",
  tools: ["repo-read", "repo-write", "web", "browser", "chat"],
  heartbeat: true,
  schedule: "*/30 8-18 * * 1-5",
  budget: 200,
  hardStop: true,
  reportsTo: "forge",
  escalateTo: "tobin",
}

/** Today's company activity, for the activity feed. */
export const ACTIVITY: ActivityDay[] = [
  {
    label: "Today",
    events: [
      {
        id: "e1",
        actor: { name: "Sentinel", email: "sentinel@agents.fernhill.example" },
        action: "started a regression run on",
        target: { label: "FRN-47", href: "/tasks/FRN-47" },
        time: "10:25",
      },
      {
        id: "e2",
        actor: { name: "Pixel", email: "pixel@agents.fernhill.example" },
        action: "opened a pull request for",
        target: { label: "FRN-44", href: "/tasks/FRN-44" },
        time: "10:21",
      },
      {
        id: "e3",
        actor: { name: "Harbor", email: "harbor@agents.fernhill.example" },
        action: "asked for approval to",
        target: {
          label: "rotate the database credentials",
          href: "/agents/approvals",
        },
        time: "10:05",
      },
      {
        id: "e4",
        actor: { name: "Rivet", email: "rivet@agents.fernhill.example" },
        action: "was stopped at its budget of €200.00",
        time: "09:40",
      },
      {
        id: "e5",
        actor: { name: "Ledger", email: "ledger@agents.fernhill.example" },
        action: "requested a budget raise for",
        target: { label: "Beacon", href: "/agents/beacon" },
        time: "09:02",
      },
    ],
  },
  {
    label: "Yesterday",
    events: [
      {
        id: "e6",
        actor: { name: "Tobin Vasquez-Ure", email: "tobin@fernhill.example" },
        action: "paused",
        target: { label: "Echo", href: "/agents/echo" },
        time: "17:04",
      },
      {
        id: "e7",
        actor: { name: "Mira Okonkwo-Hale", email: "mira@fernhill.example" },
        action: "approved hiring",
        target: { label: "Sentinel", href: "/agents/sentinel" },
        time: "11:30",
      },
    ],
  },
]
