// Deterministic mock data of the CRM examples and blocks: "Lumen Cloud", a fictional B2B SaaS
// seller with 8 reps, ~200 companies, ~600 contacts and ~150 deals over 3 pipelines, plus six
// months of activities. Names are made up and every domain ends in .example.
import { HexagonIcon } from "lucide-react"
import type * as React from "react"

import {
  type CrmActivity,
  type CrmCompany,
  type CrmContact,
  type CrmDeal,
  type CrmPipeline,
  type CrmTask,
  type CrmTicket,
  type CrmUser,
  daysBetween,
  formatMoney,
  fullName,
  type LifecycleStage,
  type TaskType,
} from "@/components/opngw/crm"
import type { AssociationSection } from "@/components/opngw/crm-associations"
import { StageBadge } from "@/components/opngw/crm-badges"
import type { ActivityDraft } from "@/components/opngw/crm-timeline"
import { matchesFilter } from "@/components/opngw/crm-filter-builder"
import { SiteHeader } from "@/components/opngw/site-header"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { MockLink } from "@/blocks/mock"
import type {
  PropertyChange,
  PropertyDef,
  PropertyGroup,
  RelationOption,
} from "@/components/opngw/crm-properties-panel"
import type { SavedView } from "@/components/opngw/crm-record-table"
import {
  matchesActivity,
  type Segment,
  type SegmentCount,
  type SegmentEvent,
} from "@/components/opngw/crm-segments"
import type {
  Availability,
  BusyInterval,
} from "@/components/opngw/crm-meeting-scheduler"
import type {
  DuplicateCandidate,
  DuplicateRecord,
} from "@/components/opngw/duplicate-merge"
import type {
  EnrollmentStatus,
  SequenceEnrollment,
  SequenceStep,
  SequenceTemplate,
} from "@/components/opngw/email-sequence"
import type {
  Lead,
  LeadStatus,
  ScoreField,
  ScoreRule,
} from "@/components/opngw/lead-scoring"

/** "Now" of the mock world, so screenshots stay stable. */
export const TODAY = "2026-11-20"
export const NOW = "2026-11-20T09:30:00Z"
export const LOCALE = "en-US"
export const CURRENCY = "USD"

// A small seeded PRNG (mulberry32), so every run builds the same world.
function prng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = prng(20261120)
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)]!
const between = (min: number, max: number) =>
  Math.floor(min + rand() * (max - min + 1))

function addDays(iso: string, days: number) {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
function at(date: string, hour: number, minute = 0) {
  return `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`
}

/* ------------------------------------------------------------------------------------------------
 * Team
 * ---------------------------------------------------------------------------------------------- */

export const USERS: CrmUser[] = [
  {
    id: "u-1",
    name: "Avery Holt",
    email: "avery@lumen.example",
    team: "Enterprise",
    title: "Account Executive",
  },
  {
    id: "u-2",
    name: "Jonas Reyes",
    email: "jonas@lumen.example",
    team: "Enterprise",
    title: "Account Executive",
  },
  {
    id: "u-3",
    name: "Priya Natarajan",
    email: "priya@lumen.example",
    team: "Mid-Market",
    title: "Account Executive",
  },
  {
    id: "u-4",
    name: "Malik Osei",
    email: "malik@lumen.example",
    team: "Mid-Market",
    title: "Account Executive",
  },
  {
    id: "u-5",
    name: "Lena Brandt",
    email: "lena@lumen.example",
    team: "SMB",
    title: "Account Executive",
  },
  {
    id: "u-6",
    name: "Tomás Ferreira",
    email: "tomas@lumen.example",
    team: "SMB",
    title: "Sales Development Rep",
  },
  {
    id: "u-7",
    name: "Hana Kobayashi",
    email: "hana@lumen.example",
    team: "Partners",
    title: "Partner Manager",
  },
  {
    id: "u-8",
    name: "Sam Whitfield",
    email: "sam@lumen.example",
    team: "Management",
    title: "VP Sales",
  },
]
/** The signed-in user. */
export const ME = USERS[0]!
const REPS = USERS.slice(0, 7)

/* ------------------------------------------------------------------------------------------------
 * Pipelines
 * ---------------------------------------------------------------------------------------------- */

export const PIPELINES: CrmPipeline[] = [
  {
    id: "new-business",
    name: "New business",
    stages: [
      {
        id: "nb-qualify",
        name: "Qualification",
        probability: 0.1,
        kind: "open",
        rotDays: 14,
      },
      {
        id: "nb-discovery",
        name: "Discovery",
        probability: 0.25,
        kind: "open",
        rotDays: 21,
      },
      {
        id: "nb-demo",
        name: "Demo",
        probability: 0.4,
        kind: "open",
        rotDays: 21,
      },
      {
        id: "nb-proposal",
        name: "Proposal",
        probability: 0.6,
        kind: "open",
        rotDays: 14,
      },
      {
        id: "nb-negotiation",
        name: "Negotiation",
        probability: 0.8,
        kind: "open",
        rotDays: 10,
      },
      { id: "nb-won", name: "Closed won", probability: 1, kind: "won" },
      { id: "nb-lost", name: "Closed lost", probability: 0, kind: "lost" },
    ],
  },
  {
    id: "expansion",
    name: "Expansion",
    stages: [
      {
        id: "ex-identified",
        name: "Identified",
        probability: 0.2,
        kind: "open",
        rotDays: 30,
      },
      {
        id: "ex-scoping",
        name: "Scoping",
        probability: 0.5,
        kind: "open",
        rotDays: 21,
      },
      {
        id: "ex-approval",
        name: "Approval",
        probability: 0.85,
        kind: "open",
        rotDays: 14,
      },
      { id: "ex-won", name: "Closed won", probability: 1, kind: "won" },
      { id: "ex-lost", name: "Closed lost", probability: 0, kind: "lost" },
    ],
  },
  {
    id: "partner",
    name: "Partner",
    stages: [
      {
        id: "pa-registered",
        name: "Registered",
        probability: 0.15,
        kind: "open",
        rotDays: 30,
      },
      {
        id: "pa-joint",
        name: "Joint pitch",
        probability: 0.45,
        kind: "open",
        rotDays: 21,
      },
      {
        id: "pa-contract",
        name: "Contract",
        probability: 0.75,
        kind: "open",
        rotDays: 14,
      },
      { id: "pa-won", name: "Closed won", probability: 1, kind: "won" },
      { id: "pa-lost", name: "Closed lost", probability: 0, kind: "lost" },
    ],
  },
]

export const WON_REASONS = [
  "Best product fit",
  "Price / value",
  "Relationship with champion",
  "Security & compliance",
  "Faster implementation",
]
export const LOST_REASONS = [
  "Chose a competitor",
  "No budget",
  "No decision / timing",
  "Missing feature",
  "Went dark",
]

/* ------------------------------------------------------------------------------------------------
 * Companies and contacts
 * ---------------------------------------------------------------------------------------------- */

const PREFIX = [
  "Northwind",
  "Bluepeak",
  "Corvid",
  "Halden",
  "Ironleaf",
  "Juniper",
  "Kestrel",
  "Larkspur",
  "Meridian",
  "Nimbus",
  "Oakhurst",
  "Pellucid",
  "Quarry",
  "Redfern",
  "Saltmarsh",
  "Tidewater",
  "Umber",
  "Verity",
  "Willow",
  "Yarrow",
  "Zephyr",
  "Ashgrove",
  "Brightwater",
  "Cinder",
  "Driftwood",
]
const SUFFIX = [
  "Analytics",
  "Logistics",
  "Health",
  "Robotics",
  "Labs",
  "Foods",
  "Energy",
  "Capital",
]
const INDUSTRIES: Record<string, string> = {
  Analytics: "Software",
  Logistics: "Transportation",
  Health: "Healthcare",
  Robotics: "Manufacturing",
  Labs: "Biotech",
  Foods: "Consumer goods",
  Energy: "Utilities",
  Capital: "Financial services",
}
const CITIES: [string, string][] = [
  ["Berlin", "DE"],
  ["Hamburg", "DE"],
  ["Munich", "DE"],
  ["Vienna", "AT"],
  ["Zurich", "CH"],
  ["Amsterdam", "NL"],
  ["London", "GB"],
  ["Dublin", "IE"],
  ["Paris", "FR"],
  ["Lisbon", "PT"],
  ["Austin", "US"],
  ["Boston", "US"],
  ["Toronto", "CA"],
  ["Stockholm", "SE"],
  ["Copenhagen", "DK"],
]
const FIRST = [
  "Maya",
  "Liam",
  "Noor",
  "Elias",
  "Sofia",
  "Mateo",
  "Ada",
  "Felix",
  "Ines",
  "Oskar",
  "Lea",
  "Ravi",
  "Clara",
  "Theo",
  "Amara",
  "Jonah",
  "Mila",
  "Arjun",
  "Greta",
  "Nils",
  "Zoe",
  "Emil",
  "Yara",
  "Lucas",
  "Hedda",
  "Kofi",
  "Isla",
  "Bruno",
  "Aiko",
  "Pavel",
]
const LAST = [
  "Lindqvist",
  "Okafor",
  "Brenner",
  "Castell",
  "Duarte",
  "Engel",
  "Fischer",
  "Grant",
  "Haddad",
  "Ivers",
  "Jensen",
  "Kowalski",
  "Lambert",
  "Moreau",
  "Novak",
  "Oyelaran",
  "Petrov",
  "Quinn",
  "Rossi",
  "Sato",
  "Thorne",
  "Ulrich",
  "Vance",
  "Wendt",
  "Xu",
  "Young",
  "Zeller",
  "Abara",
  "Bianchi",
  "Cho",
]
const TITLES = [
  "CEO",
  "CTO",
  "VP Engineering",
  "Head of Data",
  "Head of Operations",
  "CFO",
  "IT Manager",
  "Procurement Lead",
  "Product Manager",
  "Data Engineer",
  "Platform Lead",
  "COO",
]
const SOURCES = [
  "Website",
  "Webinar",
  "Referral",
  "Outbound",
  "Event",
  "Partner",
  "Paid search",
]
const TAGS = [
  "ICP",
  "Strategic",
  "Competitor user",
  "Champion",
  "Renewal 2027",
  "Beta",
]

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "")

export const COMPANIES: CrmCompany[] = []
for (let i = 0; i < 200; i++) {
  const prefix = PREFIX[i % PREFIX.length]!
  const suffix = SUFFIX[Math.floor(i / PREFIX.length) % SUFFIX.length]!
  const [city, country] = pick(CITIES)
  const employees = pick([12, 25, 40, 80, 150, 300, 650, 1200, 2500, 8000])
  const created = addDays(TODAY, -between(30, 900))
  const lifecycle: LifecycleStage = pick([
    "lead",
    "lead",
    "mql",
    "sql",
    "opportunity",
    "opportunity",
    "customer",
    "customer",
    "customer",
    "evangelist",
    "churned",
  ])
  COMPANIES.push({
    id: `co-${i + 1}`,
    name: `${prefix} ${suffix}`,
    domain: `${slug(prefix)}${slug(suffix)}.example`,
    industry: INDUSTRIES[suffix]!,
    employees,
    revenue: employees * between(80, 260) * 1000,
    city,
    country,
    ownerId: pick(REPS).id,
    lifecycle,
    createdAt: created,
    lastActivityAt: at(
      addDays(TODAY, -between(0, 60)),
      between(8, 17),
      between(0, 59)
    ),
    tags: rand() < 0.35 ? [pick(TAGS)] : [],
    properties: {
      plan: pick(["Starter", "Team", "Business", "Enterprise"]),
      nps: between(4, 10),
    },
  })
}

export const CONTACTS: CrmContact[] = []
for (let i = 0; i < 600; i++) {
  const company = COMPANIES[i % COMPANIES.length]!
  const firstName = FIRST[(i * 7) % FIRST.length]!
  const lastName = LAST[(i * 11 + Math.floor(i / 30)) % LAST.length]!
  const lifecycle: LifecycleStage =
    company.lifecycle === "customer" && rand() < 0.7
      ? "customer"
      : pick([
          "subscriber",
          "lead",
          "lead",
          "mql",
          "mql",
          "sql",
          "opportunity",
          "customer",
        ])
  CONTACTS.push({
    id: `c-${i + 1}`,
    firstName,
    lastName,
    email: `${slug(firstName)}.${slug(lastName)}@${company.domain}`,
    phone: `+49 30 ${between(1000000, 9999999)}`,
    title: pick(TITLES),
    companyId: company.id,
    ownerId: company.ownerId,
    lifecycle,
    score: between(5, 98),
    source: pick(SOURCES),
    city: company.city,
    country: company.country,
    linkedin: `https://www.linkedin.example/in/${slug(firstName)}-${slug(lastName)}`,
    createdAt: addDays(company.createdAt, between(0, 30)),
    lastActivityAt: at(
      addDays(TODAY, -between(0, 90)),
      between(8, 17),
      between(0, 59)
    ),
    tags: rand() < 0.2 ? [pick(TAGS)] : [],
  })
}

// The featured records the record blocks open.
const featuredCompany = COMPANIES[0]!
Object.assign(featuredCompany, {
  lifecycle: "opportunity",
  employees: 650,
  revenue: 120_000_000,
  city: "Berlin",
  country: "DE",
  ownerId: "u-1",
  tags: ["ICP", "Strategic"],
  industry: "Software",
})
const featuredContact = CONTACTS[0]!
Object.assign(featuredContact, {
  firstName: "Maya",
  lastName: "Lindqvist",
  email: "maya.lindqvist@northwindanalytics.example",
  title: "VP Engineering",
  lifecycle: "sql",
  ownerId: "u-1",
  score: 86,
  source: "Webinar",
  tags: ["Champion"],
})

/* ------------------------------------------------------------------------------------------------
 * Deals
 * ---------------------------------------------------------------------------------------------- */

const DEAL_PRODUCTS = [
  "Platform",
  "Data plan",
  "SSO add-on",
  "Edge bundle",
  "Support Plus",
  "Seats",
]

export const DEALS: CrmDeal[] = []
for (let i = 0; i < 150; i++) {
  const pipeline =
    i < 100 ? PIPELINES[0]! : i < 130 ? PIPELINES[1]! : PIPELINES[2]!
  const company = COMPANIES[(i * 3) % COMPANIES.length]!
  // Weight the open stages; about a third of the deals are closed.
  const r = rand()
  const open = pipeline.stages.filter((s) => s.kind === "open")
  const stage =
    r < 0.2
      ? pipeline.stages.find((s) => s.kind === "won")!
      : r < 0.32
        ? pipeline.stages.find((s) => s.kind === "lost")!
        : open[
            Math.min(
              open.length - 1,
              Math.floor(rand() * rand() * open.length * 1.6)
            )
          ]!
  const created = addDays(TODAY, -between(10, 180))
  const closed = stage.kind !== "open"
  const closeDate = closed
    ? addDays(created, between(14, 120)) < TODAY
      ? addDays(created, between(14, 120))
      : addDays(TODAY, -between(1, 20))
    : addDays(TODAY, between(-5, 150))
  const amount =
    Math.round(
      (company.employees > 1000
        ? between(40, 180)
        : company.employees > 200
          ? between(12, 60)
          : between(3, 18)) * (pipeline.id === "expansion" ? 0.6 : 1)
    ) * 1000
  const contacts = CONTACTS.filter((c) => c.companyId === company.id).slice(
    0,
    between(1, 3)
  )
  DEALS.push({
    id: `d-${i + 1}`,
    name: `${company.name.split(" ")[0]} – ${pick(DEAL_PRODUCTS)}`,
    amount,
    pipelineId: pipeline.id,
    stageId: stage.id,
    ownerId: company.ownerId,
    companyId: company.id,
    contactIds: contacts.map((c) => c.id),
    closeDate,
    createdAt: created,
    stageEnteredAt: closed ? closeDate : addDays(TODAY, -between(0, 22)),
    priority: pick(["low", "medium", "medium", "high"] as const),
    reason:
      stage.kind === "won"
        ? pick(WON_REASONS)
        : stage.kind === "lost"
          ? pick(LOST_REASONS)
          : undefined,
  })
}
const featuredDeal = DEALS[0]!
Object.assign(featuredDeal, {
  name: "Northwind – Platform rollout",
  amount: 148_000,
  stageId: "nb-proposal",
  ownerId: "u-1",
  companyId: featuredCompany.id,
  contactIds: ["c-1", "c-201", "c-401"],
  closeDate: "2026-12-18",
  createdAt: "2026-08-04",
  stageEnteredAt: "2026-11-02",
  priority: "high",
  reason: undefined,
})

/* ------------------------------------------------------------------------------------------------
 * Activities
 * ---------------------------------------------------------------------------------------------- */

const OUTCOMES = [
  "connected",
  "connected",
  "left-voicemail",
  "no-answer",
  "busy",
] as const

/** The hand-written timeline of the featured contact, company and deal. */
const FEATURED_ACTIVITY: CrmActivity[] = [
  {
    id: "a-f1",
    type: "note",
    at: "2026-11-19T16:10:00Z",
    actorId: "u-1",
    body: "Maya confirmed the security review is done. Procurement (Elias Brenner) needs the DPA redlines by Dec 2. Budget is approved for 150 seats.",
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
    pinned: true,
    comments: [
      {
        id: "cm-1",
        authorId: "u-8",
        at: "2026-11-19T17:02:00Z",
        body: "Great work. @[Priya Natarajan](u-3) can you share the DPA template from the Halden deal?",
      },
      {
        id: "cm-2",
        authorId: "u-3",
        at: "2026-11-19T17:40:00Z",
        body: "Sent it to @[Avery Holt](u-1) just now.",
      },
    ],
  },
  {
    id: "a-f2",
    type: "call",
    at: "2026-11-18T14:00:00Z",
    actorId: "u-1",
    subject: "Pricing walkthrough",
    body: "Walked through the volume tiers. They want a 3-year option with a price lock.",
    duration: 34,
    outcome: "connected",
    direction: "out",
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
  },
  {
    id: "a-f3",
    type: "email",
    at: "2026-11-17T09:12:00Z",
    actorId: "u-1",
    subject: "Proposal: Lumen Cloud platform for Northwind",
    body: "Hi Maya, attached is the proposal for the platform rollout incl. SSO and the data plan…",
    direction: "out",
    opens: 6,
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
  },
  {
    id: "a-f4",
    type: "stage",
    at: "2026-11-02T10:00:00Z",
    actorId: "u-1",
    fromStage: "Demo",
    toStage: "Proposal",
    dealId: "d-1",
    companyId: "co-1",
    contactId: "c-1",
  },
  {
    id: "a-f5",
    type: "meeting",
    at: "2026-10-29T13:00:00Z",
    actorId: "u-1",
    subject: "Technical deep dive with the platform team",
    body: "Attendees: Maya Lindqvist, Felix Okafor, Avery Holt, our SE. Covered edge routing, SSO and the migration plan.",
    duration: 60,
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
  },
  {
    id: "a-f6",
    type: "task",
    at: "2026-10-27T08:00:00Z",
    actorId: "u-1",
    subject: "Send the security questionnaire answers",
    done: true,
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
  },
  {
    id: "a-f7",
    type: "email",
    at: "2026-10-21T15:44:00Z",
    actorId: "u-1",
    subject: "Re: Security questionnaire",
    body: "Thanks Avery, the team has a few follow-up questions on data residency.",
    direction: "in",
    contactId: "c-1",
    companyId: "co-1",
    dealId: "d-1",
  },
  {
    id: "a-f8",
    type: "deal",
    at: "2026-08-04T11:00:00Z",
    actorId: "u-1",
    subject: "Northwind – Platform rollout",
    dealId: "d-1",
    companyId: "co-1",
    contactId: "c-1",
  },
  {
    id: "a-f9",
    type: "form",
    at: "2026-07-30T18:22:00Z",
    subject: "Webinar registration",
    form: {
      name: "Webinar: Edge data platforms",
      fields: {
        "Company size": "500–1000",
        Interest: "Migration from self-hosted",
        Country: "Germany",
      },
    },
    contactId: "c-1",
    companyId: "co-1",
  },
]

export const ACTIVITIES: CrmActivity[] = [...FEATURED_ACTIVITY]
{
  const start = addDays(TODAY, -182)
  for (let i = 0; i < 1400; i++) {
    const day = addDays(start, between(0, 181))
    const contact = CONTACTS[between(1, CONTACTS.length - 1)]!
    const type = pick([
      "email",
      "email",
      "email",
      "call",
      "call",
      "meeting",
      "note",
      "task",
    ] as const)
    ACTIVITIES.push({
      id: `a-${i + 1}`,
      type,
      at: at(day, between(8, 17), between(0, 59)),
      actorId: rand() < 0.85 ? contact.ownerId : pick(REPS).id,
      subject:
        type === "email"
          ? pick(["Follow-up", "Intro", "Pricing", "Next steps", "Case study"])
          : type === "meeting"
            ? pick(["Discovery call", "Demo", "QBR", "Kick-off"])
            : type === "call"
              ? pick(["Check-in", "Qualification", "Pricing"])
              : undefined,
      body:
        type === "note" ? "Quick note from the last conversation." : undefined,
      duration:
        type === "call"
          ? between(2, 45)
          : type === "meeting"
            ? pick([30, 45, 60])
            : undefined,
      outcome: type === "call" ? pick(OUTCOMES) : undefined,
      direction: type === "email" ? (rand() < 0.7 ? "out" : "in") : undefined,
      opens: type === "email" ? between(0, 4) : undefined,
      contactId: contact.id,
      companyId: contact.companyId,
      done: type === "task" ? rand() < 0.8 : undefined,
    })
  }
  ACTIVITIES.sort((a, b) => b.at.localeCompare(a.at))
}

/* ------------------------------------------------------------------------------------------------
 * Tasks and tickets
 * ---------------------------------------------------------------------------------------------- */

const TASK_TITLES: Record<TaskType, string[]> = {
  call: [
    "Follow-up call",
    "Qualification call",
    "Call about pricing",
    "Check in after trial",
  ],
  email: [
    "Send proposal",
    "Send case study",
    "Reply to security questions",
    "Recap email",
  ],
  linkedin: ["Connect on LinkedIn", "Comment on their post", "Send InMail"],
  meeting: ["Prepare the QBR", "Book the demo", "Schedule technical review"],
  todo: [
    "Update the close date",
    "Add the decision makers",
    "Review the contract redlines",
  ],
}

export const TASKS: CrmTask[] = []
for (let i = 0; i < 64; i++) {
  const type = pick([
    "call",
    "call",
    "email",
    "email",
    "linkedin",
    "meeting",
    "todo",
  ] as const)
  const contact = CONTACTS[(i * 9) % CONTACTS.length]!
  const offset = between(-6, 10)
  TASKS.push({
    id: `t-${i + 1}`,
    title: `${pick(TASK_TITLES[type])}`,
    type,
    due: at(addDays(TODAY, offset), between(8, 17), pick([0, 15, 30, 45])),
    priority: pick(["low", "medium", "medium", "high"] as const),
    ownerId: i < 40 ? ME.id : pick(REPS).id,
    contactId: contact.id,
    companyId: contact.companyId,
    dealId: DEALS.find((d) => d.companyId === contact.companyId)?.id,
    done: offset < -3 && rand() < 0.4,
  })
}
TASKS.sort((a, b) => a.due.localeCompare(b.due))

export const TICKETS: CrmTicket[] = [
  {
    id: "tk-1",
    subject: "SSO login loops after IdP change",
    status: "open",
    priority: "high",
    createdAt: "2026-11-15",
    ownerId: "u-7",
  },
  {
    id: "tk-2",
    subject: "Invoice address update",
    status: "pending",
    priority: "low",
    createdAt: "2026-11-09",
  },
  {
    id: "tk-3",
    subject: "Question about data residency",
    status: "closed",
    priority: "medium",
    createdAt: "2026-10-22",
  },
]

/* ------------------------------------------------------------------------------------------------
 * Lookups
 * ---------------------------------------------------------------------------------------------- */

export const userById = (id?: string) => USERS.find((u) => u.id === id)
export const companyById = (id?: string) => COMPANIES.find((c) => c.id === id)
export const contactById = (id?: string) => CONTACTS.find((c) => c.id === id)
export const dealById = (id?: string) => DEALS.find((d) => d.id === id)
export const pipelineById = (id?: string) => PIPELINES.find((p) => p.id === id)

/** Activities of a record. */
export function activitiesOf(filter: {
  contactId?: string
  companyId?: string
  dealId?: string
}) {
  return ACTIVITIES.filter(
    (a) =>
      (!filter.contactId || a.contactId === filter.contactId) &&
      (!filter.companyId || a.companyId === filter.companyId) &&
      (!filter.dealId || a.dealId === filter.dealId)
  )
}

/** The full name of a contact, or "". */
export const fullNameOf = (c?: CrmContact) => (c ? fullName(c) : "")

export const FEATURED = {
  contact: featuredContact,
  company: featuredCompany,
  deal: featuredDeal,
}

/* ------------------------------------------------------------------------------------------------
 * Properties, views and record rows
 * ---------------------------------------------------------------------------------------------- */

export const LIFECYCLE_OPTIONS = [
  {
    value: "subscriber",
    label: "Subscriber",
    tone: "bg-muted text-muted-foreground",
  },
  { value: "lead", label: "Lead", tone: "bg-muted text-foreground" },
  { value: "mql", label: "Marketing qualified", tone: "bg-info/10 text-info" },
  { value: "sql", label: "Sales qualified", tone: "bg-info/15 text-info" },
  {
    value: "opportunity",
    label: "Opportunity",
    tone: "bg-warning/10 text-warning",
  },
  { value: "customer", label: "Customer", tone: "bg-success/10 text-success" },
  {
    value: "evangelist",
    label: "Evangelist",
    tone: "bg-primary/10 text-primary",
  },
  {
    value: "churned",
    label: "Churned",
    tone: "bg-destructive/10 text-destructive",
  },
]

export const PROPERTY_GROUPS: PropertyGroup[] = [
  { id: "about", label: "About" },
  { id: "sales", label: "Sales" },
  { id: "marketing", label: "Marketing", collapsed: true },
  { id: "custom", label: "Custom" },
]

/** The properties of a person. */
export const CONTACT_PROPERTIES: PropertyDef[] = [
  { key: "name", label: "Name", type: "text", group: "about" },
  { key: "email", label: "Email", type: "email", group: "about" },
  { key: "phone", label: "Phone", type: "phone", group: "about" },
  { key: "title", label: "Job title", type: "text", group: "about" },
  {
    key: "company",
    label: "Company",
    type: "relation",
    relationType: "company",
    group: "about",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    type: "url",
    group: "about",
    hidden: true,
  },
  { key: "city", label: "City", type: "text", group: "about", hidden: true },
  { key: "owner", label: "Owner", type: "user", group: "sales" },
  {
    key: "lifecycle",
    label: "Lifecycle stage",
    type: "select",
    group: "sales",
    options: LIFECYCLE_OPTIONS,
  },
  {
    key: "score",
    label: "Lead score",
    type: "number",
    group: "sales",
    readOnly: true,
  },
  { key: "lastActivity", label: "Last activity", type: "date", group: "sales" },
  { key: "budget", label: "Budget", type: "currency", group: "sales" },
  {
    key: "decisionMaker",
    label: "Decision maker",
    type: "checkbox",
    group: "sales",
  },
  { key: "fit", label: "Fit rating", type: "rating", group: "sales" },
  {
    key: "source",
    label: "Source",
    type: "select",
    group: "marketing",
    options: [
      "Website",
      "Webinar",
      "Referral",
      "Outbound",
      "Event",
      "Partner",
      "Paid search",
    ].map((s) => ({ value: s, label: s })),
  },
  {
    key: "interests",
    label: "Interests",
    type: "multi-select",
    group: "marketing",
    options: ["Edge", "Data", "SSO", "Analytics", "Support"].map((s) => ({
      value: s.toLowerCase(),
      label: s,
    })),
  },
  {
    key: "notes",
    label: "Background",
    type: "textarea",
    group: "marketing",
    hidden: true,
  },
  {
    key: "created",
    label: "Created",
    type: "date",
    group: "marketing",
    readOnly: true,
    hidden: true,
  },
]

/** A person as property values. */
export function contactValues(c: CrmContact): Record<string, unknown> {
  return {
    name: fullName(c),
    email: c.email,
    phone: c.phone,
    title: c.title,
    company: c.companyId,
    linkedin: c.linkedin,
    city: c.city,
    owner: c.ownerId,
    lifecycle: c.lifecycle,
    score: c.score,
    lastActivity: c.lastActivityAt?.slice(0, 10),
    budget: c.id === "c-1" ? 180_000 : undefined,
    decisionMaker: c.id === "c-1" || (c.title ?? "").startsWith("C"),
    fit: c.id === "c-1" ? 4 : ((c.score ?? 0) % 5) + 1,
    source: c.source,
    interests: c.id === "c-1" ? ["edge", "sso"] : [],
    notes:
      c.id === "c-1"
        ? "Leads the platform team (14 engineers). Moved from a self-hosted gateway in 2025."
        : undefined,
    created: c.createdAt,
  }
}

/** The properties of a company. */
export const COMPANY_PROPERTIES: PropertyDef[] = [
  { key: "name", label: "Company name", type: "text", group: "about" },
  { key: "domain", label: "Domain", type: "url", group: "about" },
  {
    key: "industry",
    label: "Industry",
    type: "select",
    group: "about",
    options: [...new Set(Object.values(INDUSTRIES))].map((s) => ({
      value: s,
      label: s,
    })),
  },
  { key: "employees", label: "Employees", type: "number", group: "about" },
  { key: "revenue", label: "Annual revenue", type: "currency", group: "about" },
  { key: "city", label: "City", type: "text", group: "about" },
  { key: "owner", label: "Owner", type: "user", group: "sales" },
  {
    key: "lifecycle",
    label: "Lifecycle stage",
    type: "select",
    group: "sales",
    options: LIFECYCLE_OPTIONS,
  },
  {
    key: "plan",
    label: "Plan",
    type: "select",
    group: "sales",
    options: ["Starter", "Team", "Business", "Enterprise"].map((s) => ({
      value: s,
      label: s,
    })),
  },
  { key: "lastActivity", label: "Last activity", type: "date", group: "sales" },
  { key: "nps", label: "NPS", type: "number", group: "sales", hidden: true },
  {
    key: "strategic",
    label: "Strategic account",
    type: "checkbox",
    group: "sales",
  },
]

export function companyValues(c: CrmCompany): Record<string, unknown> {
  return {
    name: c.name,
    domain: `https://${c.domain}`,
    industry: c.industry,
    employees: c.employees,
    revenue: c.revenue,
    city: c.city,
    owner: c.ownerId,
    lifecycle: c.lifecycle,
    plan: c.properties?.plan,
    lastActivity: c.lastActivityAt?.slice(0, 10),
    nps: c.properties?.nps,
    strategic: c.tags?.includes("Strategic") ?? false,
  }
}

/** The properties of a deal. */
export const DEAL_PROPERTIES: PropertyDef[] = [
  { key: "name", label: "Deal name", type: "text", group: "about" },
  { key: "amount", label: "Amount", type: "currency", group: "about" },
  {
    key: "stage",
    label: "Stage",
    type: "select",
    group: "about",
    options: PIPELINES[0]!.stages.map((s) => ({ value: s.id, label: s.name })),
  },
  { key: "closeDate", label: "Close date", type: "date", group: "about" },
  { key: "owner", label: "Owner", type: "user", group: "sales" },
  {
    key: "company",
    label: "Company",
    type: "relation",
    relationType: "company",
    group: "sales",
  },
  {
    key: "priority",
    label: "Priority",
    type: "select",
    group: "sales",
    options: [
      { value: "low", label: "Low", tone: "bg-muted text-muted-foreground" },
      { value: "medium", label: "Medium", tone: "bg-info/10 text-info" },
      {
        value: "high",
        label: "High",
        tone: "bg-destructive/10 text-destructive",
      },
    ],
  },
  { key: "seats", label: "Seats", type: "number", group: "sales" },
  {
    key: "competitor",
    label: "Competitor",
    type: "select",
    group: "sales",
    options: ["Ferrous Edge", "Gatekeep", "None"].map((s) => ({
      value: s,
      label: s,
    })),
  },
  { key: "nextStep", label: "Next step", type: "textarea", group: "sales" },
]

export function dealValues(d: CrmDeal): Record<string, unknown> {
  return {
    name: d.name,
    amount: d.amount,
    stage: d.stageId,
    closeDate: d.closeDate,
    owner: d.ownerId,
    company: d.companyId,
    priority: d.priority,
    seats: Math.round(d.amount / 1000),
    competitor: d.id === "d-1" ? "Ferrous Edge" : undefined,
    nextStep:
      d.id === "d-1" ? "Send DPA redlines to procurement by Dec 2." : undefined,
  }
}

/** Companies as relation targets. */
export const COMPANY_RELATIONS: RelationOption[] = COMPANIES.map((c) => ({
  id: c.id,
  label: c.name,
  type: "company",
  hint: c.domain,
}))

/** The history of a few properties of the featured contact. */
export const CONTACT_HISTORY: Record<string, PropertyChange[]> = {
  lifecycle: [
    { value: "sql", at: "2026-10-29T13:40:00Z", userId: "u-1" },
    {
      value: "mql",
      at: "2026-08-02T08:00:00Z",
      source: "Workflow: Webinar follow-up",
    },
    {
      value: "lead",
      at: "2026-07-30T18:22:00Z",
      source: "Form: Webinar registration",
    },
  ],
  title: [
    {
      value: "VP Engineering",
      at: "2026-09-12T10:00:00Z",
      source: "Enrichment",
    },
    {
      value: "Head of Platform",
      at: "2026-07-30T18:22:00Z",
      source: "Form: Webinar registration",
    },
  ],
  owner: [
    { value: "u-1", at: "2026-08-02T08:00:00Z", userId: "u-8" },
    { value: "u-6", at: "2026-07-30T18:22:00Z", source: "Round robin" },
  ],
}

export const CONTACT_ROWS = CONTACTS.map((c) => ({
  id: c.id,
  values: contactValues(c),
}))
export const COMPANY_ROWS = COMPANIES.map((c) => ({
  id: c.id,
  values: companyValues(c),
}))
export const DEAL_ROWS = DEALS.filter(
  (d) => d.pipelineId === "new-business"
).map((d) => ({ id: d.id, values: dealValues(d) }))

/** The saved views of the contacts index. */
export const CONTACT_VIEWS: SavedView[] = [
  {
    id: "all",
    name: "All contacts",
    filter: { conjunction: "and", groups: [] },
    columns: [
      "email",
      "company",
      "owner",
      "lifecycle",
      "score",
      "lastActivity",
    ],
    layout: "table",
    sort: { key: "lastActivity", dir: "desc" },
    locked: true,
  },
  {
    id: "mine",
    name: "My contacts",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g1",
          conjunction: "and",
          conditions: [
            { id: "c1", key: "owner", operator: "is-any-of", value: ["u-1"] },
          ],
        },
      ],
    },
    columns: ["email", "company", "lifecycle", "score", "lastActivity"],
    layout: "table",
    groupBy: "lifecycle",
  },
  {
    id: "hot",
    name: "Hot leads",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g1",
          conjunction: "and",
          conditions: [{ id: "c1", key: "score", operator: "gt", value: 70 }],
        },
        {
          id: "g2",
          conjunction: "or",
          conditions: [
            {
              id: "c2",
              key: "lifecycle",
              operator: "is-any-of",
              value: ["mql", "sql"],
            },
            {
              id: "c3",
              key: "source",
              operator: "is-any-of",
              value: ["Webinar"],
            },
          ],
        },
      ],
    },
    columns: ["company", "owner", "lifecycle", "score", "source"],
    layout: "table",
    sort: { key: "score", dir: "desc" },
  },
  {
    id: "board",
    name: "Lifecycle board",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g1",
          conjunction: "and",
          conditions: [
            {
              id: "c1",
              key: "owner",
              operator: "is-any-of",
              value: ["u-1", "u-2"],
            },
          ],
        },
      ],
    },
    columns: ["company", "owner", "score"],
    layout: "board",
    boardBy: "lifecycle",
  },
]

export const COMPANY_VIEWS: SavedView[] = [
  {
    id: "all",
    name: "All companies",
    filter: { conjunction: "and", groups: [] },
    columns: ["domain", "industry", "employees", "owner", "lifecycle", "plan"],
    layout: "table",
    locked: true,
  },
  {
    id: "customers",
    name: "Customers",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g",
          conjunction: "and",
          conditions: [
            {
              id: "c",
              key: "lifecycle",
              operator: "is-any-of",
              value: ["customer", "evangelist"],
            },
          ],
        },
      ],
    },
    columns: ["industry", "employees", "revenue", "plan", "owner"],
    layout: "table",
    groupBy: "plan",
  },
  {
    id: "enterprise",
    name: "Enterprise targets",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g",
          conjunction: "and",
          conditions: [
            { id: "c", key: "employees", operator: "gt", value: 1000 },
          ],
        },
      ],
    },
    columns: ["industry", "employees", "revenue", "owner"],
    layout: "list",
  },
]

export const DEAL_VIEWS: SavedView[] = [
  {
    id: "open",
    name: "Open deals",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g",
          conjunction: "and",
          conditions: [
            {
              id: "c",
              key: "stage",
              operator: "is-none-of",
              value: ["nb-won", "nb-lost"],
            },
          ],
        },
      ],
    },
    columns: ["amount", "stage", "closeDate", "owner", "priority"],
    layout: "table",
    sort: { key: "closeDate", dir: "asc" },
  },
  {
    id: "board",
    name: "By stage",
    filter: { conjunction: "and", groups: [] },
    columns: ["amount", "owner", "closeDate"],
    layout: "board",
    boardBy: "stage",
  },
  {
    id: "closing",
    name: "Closing in 30 days",
    filter: {
      conjunction: "and",
      groups: [
        {
          id: "g",
          conjunction: "and",
          conditions: [
            { id: "c", key: "closeDate", operator: "in-next-days", value: 30 },
          ],
        },
      ],
    },
    columns: ["amount", "stage", "closeDate", "owner"],
    layout: "table",
    groupBy: "owner",
  },
]

/* ------------------------------------------------------------------------------------------------
 * Associations
 * ---------------------------------------------------------------------------------------------- */

const ROLES = [
  "decision-maker",
  "champion",
  "economic-buyer",
  "technical-buyer",
  "influencer",
]

/** The associations of the featured records. */
export function associationSections(
  kind: "contact" | "company" | "deal"
): AssociationSection[] {
  const company = FEATURED.company
  const people = CONTACTS.filter((c) => c.companyId === company.id)
  const deals = DEALS.filter((d) => d.companyId === company.id)
  const pipelineStage = (d: CrmDeal) =>
    pipelineById(d.pipelineId)?.stages.find((s) => s.id === d.stageId)
  const sections: AssociationSection[] = []
  if (kind !== "company")
    sections.push({
      type: "company",
      title: "Companies",
      items: [
        {
          id: company.id,
          name: company.name,
          email: company.domain,
          subtitle: company.domain,
          primary: true,
          meta: (
            <span className="text-xs text-muted-foreground">
              {company.industry} · {company.employees} employees
            </span>
          ),
        },
      ],
      candidates: COMPANIES.slice(1, 40).map((c) => ({
        id: c.id,
        name: c.name,
        hint: c.domain,
      })),
    })
  if (kind !== "contact")
    sections.push({
      type: "person",
      title: "Contacts",
      roles: true,
      items: people.map((p, i) => ({
        id: p.id,
        name: fullName(p),
        email: p.email,
        subtitle: p.title,
        role: ROLES[i % ROLES.length],
        primary: i === 0,
      })),
      candidates: CONTACTS.slice(3, 60).map((c) => ({
        id: c.id,
        name: fullName(c),
        hint: c.email,
      })),
    })
  if (kind !== "deal")
    sections.push({
      type: "deal",
      title: "Deals",
      items: deals.map((d) => ({
        id: d.id,
        name: d.name,
        subtitle: `${formatMoney(d.amount, { locale: LOCALE, currency: CURRENCY })} · closes ${d.closeDate}`,
        meta: pipelineStage(d) ? (
          <StageBadge stage={pipelineStage(d)!} />
        ) : undefined,
      })),
      candidates: DEALS.slice(1, 40).map((d) => ({ id: d.id, name: d.name })),
    })
  sections.push({
    type: "ticket",
    title: "Tickets",
    items: TICKETS.map((t) => ({
      id: t.id,
      name: t.subject,
      subtitle: `${t.status} · ${t.createdAt}`,
    })),
    candidates: [],
  })
  return sections
}

/* ------------------------------------------------------------------------------------------------
 * Leads and scoring
 * ---------------------------------------------------------------------------------------------- */

export const SCORE_FIELDS: ScoreField[] = [
  {
    key: "employees",
    label: "Company size",
    kind: "demographic",
    numeric: true,
  },
  {
    key: "industry",
    label: "Industry",
    kind: "demographic",
    options: [...new Set(Object.values(INDUSTRIES))],
  },
  { key: "title", label: "Job title", kind: "demographic" },
  {
    key: "country",
    label: "Country",
    kind: "demographic",
    options: ["DE", "AT", "CH", "NL", "GB", "US", "FR"],
  },
  { key: "email_open", label: "Opened an email", kind: "behavioral" },
  {
    key: "pricing_visit",
    label: "Visited the pricing page",
    kind: "behavioral",
  },
  { key: "webinar", label: "Attended a webinar", kind: "behavioral" },
  { key: "demo_request", label: "Requested a demo", kind: "behavioral" },
  { key: "unsubscribe", label: "Unsubscribed", kind: "behavioral" },
]

export const SCORE_RULES: ScoreRule[] = [
  {
    id: "r1",
    kind: "demographic",
    field: "employees",
    operator: "gte",
    value: 200,
    points: 15,
  },
  {
    id: "r2",
    kind: "demographic",
    field: "industry",
    operator: "is",
    value: "Software",
    points: 10,
  },
  {
    id: "r3",
    kind: "demographic",
    field: "title",
    operator: "contains",
    value: "Head",
    points: 10,
  },
  {
    id: "r4",
    kind: "demographic",
    field: "title",
    operator: "contains",
    value: "VP",
    points: 12,
  },
  {
    id: "r5",
    kind: "demographic",
    field: "country",
    operator: "is",
    value: "DE",
    points: 5,
  },
  {
    id: "r6",
    kind: "behavioral",
    field: "email_open",
    operator: "gte",
    value: 3,
    points: 10,
  },
  {
    id: "r7",
    kind: "behavioral",
    field: "pricing_visit",
    operator: "gte",
    value: 1,
    points: 20,
  },
  {
    id: "r8",
    kind: "behavioral",
    field: "webinar",
    operator: "gte",
    value: 1,
    points: 15,
  },
  {
    id: "r9",
    kind: "behavioral",
    field: "demo_request",
    operator: "gte",
    value: 1,
    points: 30,
  },
  {
    id: "r10",
    kind: "behavioral",
    field: "unsubscribe",
    operator: "gte",
    value: 1,
    points: -40,
  },
]

const STATUSES: LeadStatus[] = [
  "new",
  "new",
  "open",
  "open",
  "mql",
  "sql",
  "unqualified",
]
export const LEADS: Lead[] = CONTACTS.slice(0, 60).map((c, i) => {
  const company = companyById(c.companyId)!
  const r = prng(i + 7)
  return {
    id: `l-${i + 1}`,
    name: fullName(c),
    email: c.email,
    company: company.name,
    title: c.title,
    source: c.source,
    ownerId: i % 5 === 0 ? undefined : c.ownerId,
    status: i === 0 ? "sql" : STATUSES[Math.floor(r() * STATUSES.length)]!,
    createdAt: c.createdAt,
    lastActivityAt: c.lastActivityAt,
    properties: {
      employees: company.employees,
      industry: company.industry,
      title: c.title,
      country: company.country,
    },
    events: {
      email_open: Math.floor(r() * 7),
      pricing_visit: r() < 0.35 ? Math.ceil(r() * 3) : 0,
      webinar: r() < 0.25 ? 1 : 0,
      demo_request: i === 0 || r() < 0.12 ? 1 : 0,
      unsubscribe: r() < 0.05 ? 1 : 0,
    },
  }
})

/* ------------------------------------------------------------------------------------------------
 * Sequences
 * ---------------------------------------------------------------------------------------------- */

export const SEQUENCE_TEMPLATES: SequenceTemplate[] = [
  {
    id: "tpl-intro",
    name: "Intro: edge platform",
    subject: "{{company}} and a faster edge",
    body: "Hi {{first_name}},\n\nteams like yours at {{company}} cut their gateway costs by 40% with Lumen Cloud. Worth a 20-minute look?\n\nBest,\n{{sender_name}}",
  },
  {
    id: "tpl-case",
    name: "Case study: Halden Health",
    subject: "How Halden Health moved in two weeks",
    body: "Hi {{first_name}},\n\nquick follow-up with the Halden Health story — same stack as {{company}}.\n\n{{sender_name}}",
  },
  {
    id: "tpl-breakup",
    name: "Break-up email",
    subject: "Should I close your file?",
    body: "Hi {{first_name}},\n\nI have not heard back, so I assume the timing is off. Book a slot any time: {{meeting_link}}\n\n{{sender_name}}",
  },
]

export const SEQUENCE_STEPS: SequenceStep[] = [
  {
    id: "s1",
    type: "email",
    subject: SEQUENCE_TEMPLATES[0]!.subject,
    body: SEQUENCE_TEMPLATES[0]!.body,
    templateId: "tpl-intro",
    stats: { sent: 412, opened: 268, clicked: 61, replied: 38, bounced: 6 },
  },
  { id: "s2", type: "wait", days: 2 },
  {
    id: "s3",
    type: "linkedin",
    title: "Connect on LinkedIn with a short note",
    stats: { sent: 371, completed: 290 },
  },
  { id: "s4", type: "wait", days: 1 },
  {
    id: "s5",
    type: "condition",
    condition: { event: "opened", withinDays: 3 },
    branches: {
      yes: [
        {
          id: "s5y1",
          type: "call",
          title: "Call while they are warm",
          stats: { sent: 180, completed: 141 },
        },
      ],
      no: [
        {
          id: "s5n1",
          type: "email",
          thread: true,
          body: "Hi {{first_name}},\n\nbumping this up — does {{company}} have a gateway project this quarter?\n\n{{sender_name}}",
          stats: { sent: 160, opened: 70, replied: 9 },
        },
      ],
    },
  },
  { id: "s6", type: "wait", days: 4 },
  {
    id: "s7",
    type: "email",
    subject: SEQUENCE_TEMPLATES[1]!.subject,
    body: SEQUENCE_TEMPLATES[1]!.body,
    templateId: "tpl-case",
    stats: { sent: 301, opened: 162, clicked: 40, replied: 21 },
  },
  { id: "s8", type: "wait", days: 5 },
  {
    id: "s9",
    type: "email",
    subject: SEQUENCE_TEMPLATES[2]!.subject,
    body: SEQUENCE_TEMPLATES[2]!.body,
    templateId: "tpl-breakup",
    stats: { sent: 244, opened: 151, replied: 27 },
  },
]

const ENROLL_STATUS: EnrollmentStatus[] = [
  "active",
  "active",
  "active",
  "paused",
  "replied",
  "finished",
  "bounced",
  "unsubscribed",
]
export const ENROLLMENTS: SequenceEnrollment[] = CONTACTS.slice(20, 48).map(
  (c, i) => ({
    id: `e-${i + 1}`,
    name: fullName(c),
    email: c.email,
    company: companyById(c.companyId)?.name,
    status: ENROLL_STATUS[i % ENROLL_STATUS.length]!,
    step: i % 7,
    enrolledAt: addDays(TODAY, -((i * 3) % 25) - 1),
    nextAt: at(addDays(TODAY, (i % 4) + 1), 9 + (i % 6), 0),
    ownerId: "u-1",
  })
)

export const SEQUENCES = [
  {
    id: "seq-1",
    name: "Outbound: Mid-market platform teams",
    status: "active" as const,
    steps: SEQUENCE_STEPS,
    enrollments: ENROLLMENTS,
  },
  {
    id: "seq-2",
    name: "Webinar follow-up",
    status: "active" as const,
    steps: SEQUENCE_STEPS.slice(0, 3),
    enrollments: ENROLLMENTS.slice(0, 9),
  },
  {
    id: "seq-3",
    name: "Re-engage closed-lost",
    status: "paused" as const,
    steps: SEQUENCE_STEPS.slice(6),
    enrollments: ENROLLMENTS.slice(10, 14),
  },
  {
    id: "seq-4",
    name: "Enterprise ABM (draft)",
    status: "draft" as const,
    steps: [] as SequenceStep[],
    enrollments: [] as SequenceEnrollment[],
  },
]

/* ------------------------------------------------------------------------------------------------
 * Import, duplicates, segments
 * ---------------------------------------------------------------------------------------------- */

export const IMPORT_SAMPLE = {
  name: "trade-show-leads.csv",
  text: [
    "First Name,Last Name,E-mail,Phone,Company,Job Title,Lifecycle,Employees,Met on",
    "Rina,Okafor,rina.okafor@quarrylabs.example,+49 30 5550101,Quarry Labs,CTO,lead,150,2026-11-12",
    "Jonas,Feld,jonas.feld@yarrowenergy.example,+43 1 5550102,Yarrow Energy,Head of Data,mql,650,2026-11-12",
    "Maya,Lindqvist,maya.lindqvist@northwindanalytics.example,+49 30 5550103,Northwind Analytics,VP Engineering,sql,650,2026-11-13",
    "Tariq,Wendt,tariq.wendt@bluepeak.example,,Bluepeak Logistics,IT Manager,lead,80,13.11.2026",
    "Lea,Moreau,lea.moreau(at)cindercapital.example,+33 1 5550105,Cinder Capital,CFO,lead,300,2026-11-13",
    "Emil,Sato,emil.sato@umberfoods.example,+46 8 5550106,Umber Foods,Procurement Lead,customer,many,2026-11-14",
    "Ada,Rossi,ada.rossi@verityhealth.example,+39 06 5550107,Verity Health,Product Manager,opportunity,1200,2026-11-14",
    "Rina,Okafor,rina.okafor@quarrylabs.example,+49 30 5550101,Quarry Labs,CTO,lead,150,2026-11-14",
  ].join("\n"),
}

export const IMPORT_PROPERTIES = [
  {
    key: "firstName",
    label: "First name",
    type: "text" as const,
    required: true,
    aliases: ["first name", "vorname", "given name"],
  },
  {
    key: "lastName",
    label: "Last name",
    type: "text" as const,
    aliases: ["last name", "surname", "nachname"],
  },
  {
    key: "email",
    label: "Email",
    type: "email" as const,
    required: true,
    aliases: ["e-mail", "mail"],
  },
  {
    key: "phone",
    label: "Phone",
    type: "phone" as const,
    aliases: ["telephone", "telefon"],
  },
  {
    key: "company",
    label: "Company name",
    type: "text" as const,
    aliases: ["company", "organisation", "firma"],
  },
  {
    key: "title",
    label: "Job title",
    type: "text" as const,
    aliases: ["title", "position"],
  },
  {
    key: "lifecycle",
    label: "Lifecycle stage",
    type: "select" as const,
    options: LIFECYCLE_OPTIONS,
    aliases: ["lifecycle", "stage"],
  },
  {
    key: "employees",
    label: "Company size",
    type: "number" as const,
    aliases: ["employees", "headcount"],
  },
]

export const EXISTING_CONTACT_KEYS = CONTACTS.map((c) => ({ email: c.email }))

/** Three duplicates of the featured contact. */
export const DUPLICATES: DuplicateRecord[] = [
  {
    id: "c-1",
    name: "Maya Lindqvist",
    email: "maya.lindqvist@northwindanalytics.example",
    subtitle: "VP Engineering · Northwind Analytics",
    createdAt: "2026-07-30",
    values: { ...contactValues(FEATURED.contact), interests: ["edge", "sso"] },
    stats: [
      { label: "activities", value: 42 },
      { label: "deals", value: 2 },
    ],
  },
  {
    id: "c-dup-1",
    name: "Maya Lindquist",
    email: "m.lindquist@northwindanalytics.example",
    subtitle: "Head of Platform · Northwind",
    createdAt: "2026-09-04",
    values: {
      name: "Maya Lindquist",
      email: "m.lindquist@northwindanalytics.example",
      phone: "+49 30 5550199",
      title: "Head of Platform",
      company: "co-1",
      owner: "u-6",
      lifecycle: "mql",
      score: 61,
      lastActivity: "2026-11-02",
      source: "Event",
      interests: ["data", "analytics"],
      decisionMaker: false,
      fit: 3,
    },
    stats: [
      { label: "activities", value: 5 },
      { label: "deals", value: 0 },
    ],
  },
  {
    id: "c-dup-2",
    name: "M. Lindqvist",
    email: "maya@northwind.example",
    createdAt: "2026-10-18",
    values: {
      name: "M. Lindqvist",
      email: "maya@northwind.example",
      lifecycle: "lead",
      owner: "u-5",
      source: "Paid search",
      score: 22,
    },
    stats: [{ label: "activities", value: 1 }],
  },
]

export const DUPLICATE_CANDIDATES: DuplicateCandidate[] = [
  {
    id: "dup-1",
    records: DUPLICATES.map((d) => ({
      id: d.id,
      name: d.name,
      email: d.email,
      subtitle: d.subtitle,
    })),
    confidence: 0.94,
    reason: "Similar name, same company",
  },
  {
    id: "dup-2",
    records: [
      {
        id: "c-12",
        name: "Felix Grant",
        email: "felix.grant@corvidrobotics.example",
      },
      {
        id: "c-x",
        name: "Felix Grant",
        email: "fgrant@corvidrobotics.example",
      },
    ],
    confidence: 0.81,
    reason: "Same name and domain",
  },
  {
    id: "dup-3",
    records: [
      {
        id: "c-44",
        name: "Ines Petrov",
        email: "ines.petrov@juniperfoods.example",
      },
      {
        id: "c-y",
        name: "Ines Petrova",
        email: "ines.petrov@juniperfoods.example",
      },
    ],
    confidence: 0.99,
    reason: "Same email",
  },
]

export const SEGMENT_EVENTS: SegmentEvent[] = [
  { key: "email", label: "Opened an email" },
  { key: "call", label: "Had a call" },
  { key: "meeting", label: "Attended a meeting" },
  { key: "form", label: "Submitted a form" },
  { key: "note", label: "Got a note" },
]

/** Counts the contacts that match a segment, with a sample (the mock "server"). */
export function countSegment(segment: Segment): SegmentCount {
  const now = NOW
  const byContact = new Map<string, CrmActivity[]>()
  for (const a of ACTIVITIES) {
    if (!a.contactId) continue
    byContact.set(a.contactId, [...(byContact.get(a.contactId) ?? []), a])
  }
  const matches = CONTACT_ROWS.filter((row) => {
    const props = matchesFilter(row.values, segment.filter, now)
    const acts = byContact.get(row.id) ?? []
    const activity = matchesActivity(
      (event, days) =>
        acts.filter(
          (a) =>
            a.type === event && daysBetween(a.at.slice(0, 10), TODAY) <= days
        ).length,
      segment.activity,
      segment.match
    )
    const hasProps = segment.filter.groups.some((g) => g.conditions.length)
    const hasActivity = segment.activity.length > 0
    if (segment.match === "any" && hasProps && hasActivity)
      return props || activity
    return props && activity
  })
  return {
    count: matches.length,
    sample: matches.slice(0, 6).map((r) => ({
      id: r.id,
      name: String(r.values.name),
      email: String(r.values.email),
      subtitle: companyById(String(r.values.company))?.name,
    })),
  }
}

/* ------------------------------------------------------------------------------------------------
 * Forecast, funnel, meetings
 * ---------------------------------------------------------------------------------------------- */

/** Monthly quota per rep. */
export function quota(userId: string, period: "month" | "quarter") {
  const monthly: Record<string, number> = {
    "u-1": 120_000,
    "u-2": 110_000,
    "u-3": 70_000,
    "u-4": 70_000,
    "u-5": 35_000,
    "u-6": 20_000,
    "u-7": 50_000,
    "u-8": 0,
  }
  return (monthly[userId] ?? 0) * (period === "quarter" ? 3 : 1)
}

export const FUNNEL_STEPS = [
  { key: "lead", label: "Leads", value: CONTACTS.length },
  {
    key: "mql",
    label: "Marketing qualified",
    value: CONTACTS.filter((c) =>
      ["mql", "sql", "opportunity", "customer", "evangelist"].includes(
        c.lifecycle
      )
    ).length,
  },
  {
    key: "sql",
    label: "Sales qualified",
    value: CONTACTS.filter((c) =>
      ["sql", "opportunity", "customer", "evangelist"].includes(c.lifecycle)
    ).length,
  },
  { key: "deal", label: "Deals", value: DEALS.length },
  {
    key: "won",
    label: "Won",
    value: DEALS.filter((d) => d.stageId.endsWith("-won")).length,
  },
]

export const AVAILABILITY: Availability = {
  timeZone: "Europe/Berlin",
  weekly: {
    0: [],
    1: [
      { start: "09:00", end: "12:00" },
      { start: "13:00", end: "17:00" },
    ],
    2: [
      { start: "09:00", end: "12:00" },
      { start: "13:00", end: "17:00" },
    ],
    3: [{ start: "10:00", end: "16:00" }],
    4: [
      { start: "09:00", end: "12:00" },
      { start: "13:00", end: "17:00" },
    ],
    5: [{ start: "09:00", end: "13:00" }],
    6: [],
  },
  durations: [15, 30, 60],
  buffer: 10,
  notice: 4,
  window: 30,
  step: 30,
}

/** Busy times from the owner's calendar over the next weeks. */
export const BUSY: BusyInterval[] = Array.from({ length: 24 }, (_, i) => {
  const day = addDays(TODAY, Math.floor(i / 2) + 1)
  const hour = 9 + ((i * 5) % 7)
  return { start: at(day, hour - 1, 0), end: at(day, hour, 0) }
})

/** Resolves a task's contact for the task queue. */
export function taskRelated(task: CrmTask) {
  const c = contactById(task.contactId)
  if (!c) return undefined
  return {
    type: "person" as const,
    name: fullName(c),
    subtitle: [c.title, companyById(c.companyId)?.name]
      .filter(Boolean)
      .join(" · "),
    email: c.email,
    phone: c.phone,
  }
}

/* ------------------------------------------------------------------------------------------------
 * Frame of the CRM blocks
 * ---------------------------------------------------------------------------------------------- */

export const CRM_NAV = [
  { href: "/crm", label: "Dashboard" },
  { href: "/crm/contacts", label: "Contacts" },
  { href: "/crm/companies", label: "Companies" },
  { href: "/crm/deals", label: "Deals" },
  { href: "/crm/sequences", label: "Sequences" },
  { href: "/crm/meetings", label: "Meetings" },
]

/** The CRM app frame of the blocks: header with navigation and the signed-in rep. */
export function CrmFrame({
  current,
  children,
  wide = true,
}: {
  current: string
  children: React.ReactNode
  wide?: boolean
}) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader
        brand={
          <>
            <HexagonIcon className="size-5 text-primary" /> Lumen CRM
          </>
        }
        nav={CRM_NAV.map((n) => ({ ...n, current: n.label === current }))}
        linkAs={MockLink}
        actions={
          <UserAvatar
            name={ME.name}
            email={ME.email}
            className="size-7 rounded-full *:rounded-full"
          />
        }
      />
      <main
        className={
          wide
            ? "mx-auto flex w-full max-w-[96rem] flex-col gap-6 px-4 py-6"
            : "mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8"
        }
      >
        {children}
      </main>
    </div>
  )
}

let logSeq = 0

/** Turns a logged draft of the timeline composer into an activity of the signed-in rep. */
export function logActivity(
  draft: ActivityDraft,
  scope: Partial<CrmActivity>
): CrmActivity {
  return {
    id: `log-${++logSeq}`,
    type: draft.type,
    at: draft.at,
    actorId: ME.id,
    subject: draft.subject,
    body: draft.body,
    duration: draft.duration,
    outcome: draft.outcome,
    direction: draft.direction,
    done: draft.type === "task" ? false : undefined,
    ...scope,
  }
}
