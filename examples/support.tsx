"use client"

// Deterministic mock data of the support examples and blocks: the help desk of "Northwind
// Goods", a fictional shop. Names are made up and every domain ends in .example.
import type { JSONContent } from "@tiptap/core"
import * as React from "react"
import {
  CreditCardIcon,
  PackageIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  TruckIcon,
  UserCogIcon,
} from "lucide-react"

import type {
  ArticleDraft,
  ArticleVersion,
} from "@/components/opngw/article-editor"
import type {
  TeamAgent,
  SupportQueue,
} from "@/components/opngw/agent-workspace"
import type { SurveyResponse } from "@/components/opngw/csat-nps"
import type { PortalTicket } from "@/components/opngw/customer-portal"
import type {
  HelpArticle,
  HelpCategory,
} from "@/components/opngw/knowledge-base"
import type { ChatConversation } from "@/components/opngw/live-chat-console"
import type {
  ChatAgent,
  ChatMessage,
} from "@/components/opngw/live-chat-widget"
import type { Macro, MacroVariable } from "@/components/opngw/macros-manager"
import type {
  BusinessSchedule,
  SlaPolicy,
} from "@/components/opngw/sla-policies"
import type {
  AssignableAgent,
  AutomationRule,
} from "@/components/opngw/support-automations"
import type {
  AgentStats,
  SupportMetrics,
  VolumePoint,
} from "@/components/opngw/support-dashboard"
import type { ThreadEntry } from "@/components/opngw/ticket-thread"

/** "Now" of the mock world, so screenshots stay stable. */
export const NOW = "2026-11-20T09:30:00Z"
export const LOCALE = "en-US"

// A small seeded PRNG (mulberry32), so every run builds the same data.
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
const between = (min: number, max: number) =>
  Math.floor(min + rand() * (max - min + 1))

/** Waits a little, like a network call. */
export const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms))

// ---------------------------------------------------------------------------------------------
// Help centre

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "orders",
    title: "Orders & payment",
    description:
      "Placing orders, payment methods, invoices and discount codes.",
    icon: CreditCardIcon,
    href: "#orders",
    sections: [
      { id: "placing", title: "Placing an order" },
      { id: "payment", title: "Payment & invoices" },
    ],
  },
  {
    id: "shipping",
    title: "Shipping & delivery",
    description: "Delivery times, tracking and shipping to other countries.",
    icon: TruckIcon,
    href: "#shipping",
  },
  {
    id: "returns",
    title: "Returns & refunds",
    description: "Send something back, exchanges and when your refund arrives.",
    icon: RotateCcwIcon,
    href: "#returns",
  },
  {
    id: "products",
    title: "Products & care",
    description:
      "Sizes, materials and how to care for linen, wool and leather.",
    icon: PackageIcon,
    href: "#products",
  },
  {
    id: "account",
    title: "Your account",
    description: "Sign-in, addresses, newsletters and deleting your data.",
    icon: UserCogIcon,
    href: "#account",
  },
  {
    id: "security",
    title: "Privacy & security",
    description: "How we protect your data and payment details.",
    icon: ShieldCheckIcon,
    href: "#security",
  },
]

const TRACK_BODY = `Every order gets a tracking number as soon as it leaves our warehouse in Hamburg.

## Find your tracking number

You'll find the number in the **shipping confirmation** email and in *Your account → Orders*. Click the number to open the carrier's tracking page.

## Delivery times

- Germany: 1–2 business days
- EU: 2–5 business days
- UK and Switzerland: 3–6 business days (customs may add a day)

### Express delivery

Orders placed before 2 pm with **Express** arrive the next business day within Germany.

## My parcel hasn't moved

Tracking can pause for up to 48 hours while the parcel changes carriers. If nothing happens after three business days, [contact us](#contact) with your order number and we'll open an inquiry with the carrier.

## Wrong address

As long as the order shows *Processing*, we can still change the address. Once shipped, ask the carrier to redirect the parcel with the tracking number.`

const RETURN_BODY = `You can return any unworn item within **30 days** of delivery.

## Start a return

1. Open *Your account → Orders* and pick the order.
2. Click **Return items**, choose the items and a reason.
3. Print the prepaid label or show the QR code at a drop-off point.

## Refund timing

We refund to the original payment method within 5 business days after the parcel arrives. Card refunds can take another 3–5 days to show up.

## Exchanges

Choose **Exchange** instead of **Refund** to get another size or colour. We ship the new item as soon as your return is scanned by the carrier.

## Items that can't be returned

- Gift cards
- Personalised items
- Underwear and socks with the hygiene seal removed`

const SIZE_BODY = `Our sizes follow EU standards. When in doubt, take the larger size for linen shirts — linen relaxes less than cotton.

## Measure yourself

- **Chest:** around the fullest part, under the arms
- **Waist:** around the narrowest part
- **Sleeve:** from the centre back of the neck to the wrist

## Size chart

- **S:** chest 88–96 cm, waist 74–82 cm
- **M:** chest 96–104 cm, waist 82–90 cm
- **L:** chest 104–112 cm, waist 90–98 cm

## Still unsure?

Chat with us — we can measure a garment for you.`

const a = (
  id: string,
  title: string,
  categoryId: string,
  extra: Partial<HelpArticle>
): HelpArticle => ({
  id,
  title,
  categoryId,
  href: `#article-${id}`,
  updatedAt: "2026-10-14",
  author: "Mia Hoffmann",
  views: between(200, 9000),
  helpfulRatio: 0.7 + rand() * 0.28,
  readingMinutes: between(2, 6),
  visibility: "public",
  ...extra,
})

export const HELP_ARTICLES: HelpArticle[] = [
  a("a1", "Where is my order? Tracking your parcel", "shipping", {
    excerpt:
      "Find your tracking number, delivery times by country and what to do when a parcel stalls.",
    body: TRACK_BODY,
    tags: ["tracking", "delivery", "parcel"],
    views: 18420,
    promoted: true,
    updatedAt: "2026-11-12",
  }),
  a("a2", "How do I return an item?", "returns", {
    excerpt:
      "Start a return in your account, print the free label and get your refund within 5 days.",
    body: RETURN_BODY,
    tags: ["return", "refund", "label"],
    views: 15210,
    promoted: true,
  }),
  a("a3", "When will I get my refund?", "returns", {
    excerpt:
      "Refunds go back to the original payment method within 5 business days after we receive the parcel.",
    body: "Refunds go back to the original payment method within **5 business days** after we receive your return.\n\n## Card payments\n\nYour bank may need another 3–5 days.\n\n## PayPal\n\nPayPal refunds usually show within 24 hours.",
    tags: ["refund", "payment"],
    views: 9120,
  }),
  a("a4", "Find your size", "products", {
    excerpt: "Measure chest, waist and sleeve and compare with our size chart.",
    body: SIZE_BODY,
    tags: ["size", "fit", "linen"],
    views: 7340,
  }),
  a("a5", "Which payment methods do you accept?", "orders", {
    sectionId: "payment",
    excerpt:
      "Cards, PayPal, Apple Pay, Google Pay, SEPA direct debit and invoice (Germany only).",
    body: "We accept Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay and SEPA direct debit.\n\n## Pay by invoice\n\nAvailable in Germany for orders up to €500.\n\n## Is my payment safe?\n\nCard details never touch our servers; they go straight to our payment provider.",
    tags: ["payment", "card", "paypal"],
  }),
  a("a6", "Download an invoice", "orders", {
    sectionId: "payment",
    excerpt: "Every order has a PDF invoice in your account.",
    body: "Open *Your account → Orders*, pick the order and click **Download invoice**.\n\n## Business invoices\n\nAdd your company name and VAT ID at checkout to get them on the invoice.",
    tags: ["invoice", "vat", "pdf"],
  }),
  a("a7", "Change or cancel an order", "orders", {
    sectionId: "placing",
    excerpt:
      "Orders can be changed until they're packed — usually within 1 hour.",
    body: "Orders can be changed or cancelled while they show **Processing**.\n\n## How\n\nReply to your order confirmation or chat with us. Once packed, you can return the items instead.",
    tags: ["cancel", "change", "order"],
  }),
  a("a8", "Using a discount code", "orders", {
    sectionId: "placing",
    excerpt: "Enter the code in the cart; one code per order.",
    body: "Enter your code in the cart under **Discount code** and click Apply.\n\n## The code doesn't work\n\nCheck the expiry date and the minimum order value.",
    tags: ["discount", "code", "coupon"],
  }),
  a("a9", "Shipping to the UK and Switzerland", "shipping", {
    excerpt:
      "Duties and taxes are included at checkout, so there's nothing to pay on delivery.",
    body: "We ship duty paid (DDP) to the UK and Switzerland.\n\n## Delivery times\n\n3–6 business days.",
    tags: ["customs", "uk", "switzerland", "delivery"],
  }),
  a("a10", "Caring for linen", "products", {
    excerpt: "Wash at 40 °C, don't tumble dry, iron while damp.",
    body: "Linen gets softer with every wash.\n\n## Washing\n\nWash at 40 °C with similar colours.\n\n## Drying\n\nHang to dry; iron while slightly damp.",
    tags: ["linen", "care", "washing"],
  }),
  a("a11", "Reset your password", "account", {
    excerpt:
      "Use “Forgot password” on the sign-in page; the link is valid for one hour.",
    body: "Click **Forgot password** on the sign-in page and enter your email. The link is valid for one hour.",
    tags: ["password", "sign-in", "account"],
  }),
  a("a12", "Delete your account and data", "account", {
    excerpt:
      "Request deletion in your account settings; we erase your data within 30 days.",
    body: "Go to *Account → Privacy* and click **Delete account**. Invoices are kept for 10 years as required by law.",
    tags: ["gdpr", "privacy", "delete"],
  }),
  a("a13", "Escalating carrier inquiries", "shipping", {
    excerpt: "Internal: how to open a lost-parcel inquiry with DHL and DPD.",
    body: "Internal steps for agents.\n\n## DHL\n\nOpen the business portal and file an inquiry with the tracking number.\n\n## DPD\n\nUse the claims form; attach the packing slip.",
    tags: ["carrier", "lost", "internal"],
    visibility: "internal",
  }),
  a("a14", "Is my payment data secure?", "security", {
    excerpt: "Payments are handled by a PCI DSS certified provider.",
    body: "We never store full card numbers. Payments are processed by a PCI DSS Level 1 provider.",
    tags: ["security", "payment", "pci"],
  }),
]

/** A draft of the tracking article for the editor. */
export const ARTICLE_DRAFT: ArticleDraft = {
  title: "Where is my order? Tracking your parcel",
  excerpt: HELP_ARTICLES[0].excerpt!,
  categoryId: "shipping",
  visibility: "public",
  tags: ["tracking", "delivery"],
  promoted: true,
  feedback: true,
  content: {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "Every order gets a tracking number as soon as it leaves our warehouse in Hamburg.",
          },
        ],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Find your tracking number" }],
      },
      {
        type: "paragraph",
        content: [
          { type: "text", text: "You'll find the number in the " },
          {
            type: "text",
            marks: [{ type: "bold" }],
            text: "shipping confirmation",
          },
          { type: "text", text: " email and in Your account → Orders." },
        ],
      },
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Delivery times" }],
      },
      {
        type: "bulletList",
        content: [
          "Germany: 1–2 business days",
          "EU: 2–5 business days",
          "UK and Switzerland: 3–6 business days",
        ].map((text) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text }] }],
        })),
      },
    ],
  } satisfies JSONContent,
}

export const ARTICLE_VERSIONS: ArticleVersion[] = [
  {
    id: "v7",
    label: "v7",
    author: "Mia Hoffmann",
    savedAt: "2026-11-12T10:04:00Z",
    note: "Express cut-off moved to 2 pm",
  },
  {
    id: "v6",
    label: "v6",
    author: "Mia Hoffmann",
    savedAt: "2026-11-02T15:40:00Z",
    published: true,
  },
  {
    id: "v5",
    label: "v5",
    author: "Jonas Weber",
    savedAt: "2026-09-18T08:12:00Z",
    note: "Added UK and Switzerland",
  },
  {
    id: "v4",
    label: "v4",
    author: "Jonas Weber",
    savedAt: "2026-06-03T13:30:00Z",
  },
]

// ---------------------------------------------------------------------------------------------
// Agents

export const AGENTS_DIR = [
  { id: "u1", name: "Mia Hoffmann", email: "mia@northwind.example" },
  { id: "u2", name: "Jonas Weber", email: "jonas@northwind.example" },
  { id: "u3", name: "Lea Schmitt", email: "lea@northwind.example" },
  { id: "u4", name: "Noah Fischer", email: "noah@northwind.example" },
  { id: "u5", name: "Emma Becker", email: "emma@northwind.example" },
  { id: "u6", name: "Paul Wagner", email: "paul@northwind.example" },
]

export const CHAT_AGENTS: ChatAgent[] = AGENTS_DIR.slice(0, 3)

// ---------------------------------------------------------------------------------------------
// Macros

export const MACRO_VARIABLES: MacroVariable[] = [
  {
    key: "requester.firstName",
    label: "Requester's first name",
    sample: "Sarah",
  },
  { key: "ticket.number", label: "Ticket number", sample: "#4821" },
  { key: "order.number", label: "Order number", sample: "NW-10482" },
  {
    key: "order.trackingUrl",
    label: "Tracking link",
    sample: "https://track.carrier.example/NW10482",
  },
  { key: "agent.firstName", label: "Your first name", sample: "Mia" },
]

/** Values of the variables for the open ticket. */
export const MACRO_CONTEXT: Record<string, string> = Object.fromEntries(
  MACRO_VARIABLES.map((v) => [v.key, v.sample])
)

export const MACROS: Macro[] = [
  {
    id: "m1",
    title: "Where is my order — tracking link",
    category: "Shipping",
    body: "Hi {{requester.firstName}},\n\nthanks for reaching out! Your order {{order.number}} is on its way — you can follow it here: {{order.trackingUrl}}\n\nBest,\n{{agent.firstName}}",
    actions: [
      { type: "status", value: "pending" },
      { type: "addTags", value: ["wismo"] },
    ],
    scope: "everyone",
    usage: 412,
  },
  {
    id: "m2",
    title: "Lost parcel — inquiry opened",
    category: "Shipping",
    body: "Hi {{requester.firstName}},\n\nI'm sorry your parcel hasn't arrived. I've opened an inquiry with the carrier and will get back to you within 3 business days.\n\n{{agent.firstName}}",
    actions: [
      { type: "status", value: "pending" },
      { type: "priority", value: "high" },
      { type: "group", value: "Tier 2" },
    ],
    scope: "everyone",
    usage: 58,
  },
  {
    id: "m3",
    title: "Return instructions",
    category: "Returns",
    body: "Hi {{requester.firstName}},\n\nyou can start your return in your account under Orders → Return items. The label is free.\n\n{{agent.firstName}}",
    actions: [{ type: "status", value: "solved" }],
    scope: "everyone",
    usage: 233,
  },
  {
    id: "m4",
    title: "Refund issued",
    category: "Returns",
    body: "Hi {{requester.firstName}},\n\nwe've issued your refund for {{order.number}}. It should show up within 3–5 business days.\n\n{{agent.firstName}}",
    actions: [
      { type: "status", value: "solved" },
      { type: "addTags", value: ["refunded"] },
    ],
    scope: "team",
    usage: 141,
  },
  {
    id: "m5",
    title: "Escalate to billing",
    category: "Billing",
    body: "Hi {{requester.firstName}},\n\nI've passed this on to our billing team, who'll reply today.",
    actions: [
      { type: "group", value: "Billing" },
      { type: "priority", value: "high" },
    ],
    scope: "everyone",
    usage: 37,
  },
  {
    id: "m6",
    title: "Close — no reply",
    body: "Hi {{requester.firstName}},\n\nwe haven't heard back, so I'm closing this request. Just reply to reopen it.",
    actions: [{ type: "status", value: "solved" }],
    scope: "personal",
    usage: 12,
  },
]

// ---------------------------------------------------------------------------------------------
// SLA

export const SCHEDULE: BusinessSchedule = {
  id: "s1",
  name: "Hamburg office",
  timeZone: "Europe/Berlin",
  week: [
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "18:00" },
    { open: "08:00", close: "16:00" },
    { open: "10:00", close: "14:00" },
    null,
  ],
  holidays: [
    { id: "h1", date: "2026-12-24", name: "Christmas Eve" },
    { id: "h2", date: "2026-12-25", name: "Christmas Day" },
    { id: "h3", date: "2026-12-26", name: "Boxing Day" },
    { id: "h4", date: "2027-01-01", name: "New Year's Day" },
  ],
}

export const SCHEDULES: BusinessSchedule[] = [
  SCHEDULE,
  {
    ...SCHEDULE,
    id: "s2",
    name: "24/7",
    timeZone: "UTC",
    week: Array(7).fill({ open: "00:00", close: "23:59" }),
    holidays: [],
  },
]

export const SLA_POLICIES: SlaPolicy[] = [
  {
    id: "sla1",
    name: "Enterprise",
    description: "Customers on the Enterprise plan.",
    conditions: ["Customer plan is Enterprise"],
    scheduleId: "s2",
    enabled: true,
    targets: [
      {
        priority: "urgent",
        firstResponse: 15,
        nextResponse: 60,
        resolution: 240,
        businessHours: false,
      },
      {
        priority: "high",
        firstResponse: 60,
        nextResponse: 120,
        resolution: 480,
        businessHours: false,
      },
      {
        priority: "normal",
        firstResponse: 240,
        nextResponse: 480,
        resolution: 1440,
        businessHours: true,
      },
      {
        priority: "low",
        firstResponse: 480,
        nextResponse: 1440,
        resolution: 4320,
        businessHours: true,
      },
    ],
    breachRules: [
      {
        id: "b1",
        metric: "firstResponse",
        when: "before",
        offset: 10,
        action: "notifyAssignee",
      },
      {
        id: "b2",
        metric: "resolution",
        when: "after",
        offset: 0,
        action: "notifyLead",
      },
    ],
  },
  {
    id: "sla2",
    name: "Chat",
    conditions: ["Channel is Chat"],
    scheduleId: "s1",
    enabled: true,
    targets: [
      {
        priority: "urgent",
        firstResponse: 2,
        nextResponse: 5,
        businessHours: true,
      },
      {
        priority: "high",
        firstResponse: 3,
        nextResponse: 10,
        businessHours: true,
      },
      {
        priority: "normal",
        firstResponse: 5,
        nextResponse: 15,
        businessHours: true,
      },
      {
        priority: "low",
        firstResponse: 10,
        nextResponse: 30,
        businessHours: true,
      },
    ],
    breachRules: [],
  },
  {
    id: "sla3",
    name: "Standard",
    description: "Everything else.",
    conditions: [],
    scheduleId: "s1",
    enabled: true,
    targets: [
      {
        priority: "urgent",
        firstResponse: 60,
        resolution: 480,
        businessHours: true,
      },
      {
        priority: "high",
        firstResponse: 240,
        resolution: 1440,
        businessHours: true,
      },
      {
        priority: "normal",
        firstResponse: 480,
        resolution: 2880,
        businessHours: true,
      },
      { priority: "low", firstResponse: 1440, businessHours: true },
    ],
    breachRules: [
      {
        id: "b3",
        metric: "firstResponse",
        when: "after",
        offset: 60,
        action: "raisePriority",
      },
    ],
  },
  {
    id: "sla4",
    name: "Holiday season (paused)",
    conditions: ["Tags contain holiday"],
    scheduleId: "s1",
    enabled: false,
    targets: [
      { priority: "urgent", firstResponse: 120, businessHours: true },
      { priority: "high", firstResponse: 480, businessHours: true },
      { priority: "normal", firstResponse: 1440, businessHours: true },
      { priority: "low", firstResponse: 2880, businessHours: true },
    ],
    breachRules: [],
  },
]

// ---------------------------------------------------------------------------------------------
// Automations

export const AUTOMATION_RULES: AutomationRule[] = [
  {
    id: "r1",
    name: "Route billing questions",
    trigger: "ticket.created",
    match: "any",
    enabled: true,
    runs: 184,
    conditions: [
      { id: "c1", field: "subject", operator: "contains", value: "invoice" },
      { id: "c2", field: "subject", operator: "contains", value: "refund" },
    ],
    actions: [
      { id: "x1", type: "group", value: "Billing" },
      { id: "x2", type: "tags.add", value: "billing" },
    ],
  },
  {
    id: "r2",
    name: "Enterprise is high priority",
    trigger: "ticket.created",
    match: "all",
    enabled: true,
    runs: 62,
    conditions: [
      {
        id: "c3",
        field: "requester.plan",
        operator: "is",
        value: "Enterprise",
      },
      { id: "c4", field: "priority", operator: "is", value: "Normal" },
    ],
    actions: [{ id: "x3", type: "priority", value: "High" }],
  },
  {
    id: "r3",
    name: "Reopen on customer reply",
    trigger: "customer.replied",
    match: "all",
    enabled: true,
    runs: 913,
    conditions: [
      { id: "c5", field: "status", operator: "is", value: "Pending" },
    ],
    actions: [{ id: "x4", type: "status", value: "Open" }],
  },
  {
    id: "r4",
    name: "Close pending after 4 days",
    trigger: "ticket.idle",
    match: "all",
    enabled: false,
    runs: 0,
    conditions: [
      { id: "c6", field: "status", operator: "is", value: "Pending" },
      { id: "c7", field: "hours.since", operator: "greater", value: "96" },
    ],
    actions: [
      { id: "x5", type: "status", value: "Solved" },
      { id: "x6", type: "email", value: "Closed for no reply" },
    ],
  },
]

export const SKILLS = ["English", "German", "Billing", "Returns", "Technical"]

export const ASSIGNABLE_AGENTS: AssignableAgent[] = [
  {
    ...AGENTS_DIR[0],
    skills: ["English", "German", "Returns"],
    load: 6,
    capacity: 12,
    available: true,
  },
  {
    ...AGENTS_DIR[1],
    skills: ["German", "Billing"],
    load: 9,
    capacity: 10,
    available: true,
  },
  {
    ...AGENTS_DIR[2],
    skills: ["English", "Technical"],
    load: 3,
    capacity: 12,
    available: true,
  },
  {
    ...AGENTS_DIR[3],
    skills: ["English", "German", "Billing"],
    load: 12,
    capacity: 12,
    available: true,
  },
  {
    ...AGENTS_DIR[4],
    skills: ["German", "Returns"],
    load: 2,
    capacity: 8,
    available: false,
  },
]

// ---------------------------------------------------------------------------------------------
// Workspace

export const QUEUES: SupportQueue[] = [
  {
    id: "q1",
    name: "Live chat",
    channel: "chat",
    waiting: 3,
    longestWait: 4,
    atRisk: 1,
  },
  {
    id: "q2",
    name: "Email — Tier 1",
    channel: "email",
    waiting: 27,
    longestWait: 185,
    atRisk: 4,
  },
  { id: "q3", name: "Billing", channel: "email", waiting: 8, longestWait: 95 },
  {
    id: "q4",
    name: "Phone callbacks",
    channel: "phone",
    waiting: 2,
    longestWait: 12,
  },
]

export const TEAM: TeamAgent[] = [
  {
    ...AGENTS_DIR[0],
    status: "online",
    team: "Tier 1",
    since: "for 2 h",
    solvedToday: 18,
    load: { chat: { load: 2, capacity: 3 }, email: { load: 6, capacity: 12 } },
  },
  {
    ...AGENTS_DIR[1],
    status: "busy",
    team: "Billing",
    since: "for 25 min",
    solvedToday: 11,
    load: {
      chat: { load: 0, capacity: 2 },
      email: { load: 9, capacity: 10 },
      phone: { load: 1, capacity: 1 },
    },
  },
  {
    ...AGENTS_DIR[2],
    status: "online",
    team: "Tier 2",
    since: "for 4 h",
    solvedToday: 7,
    load: { chat: { load: 3, capacity: 3 }, email: { load: 3, capacity: 12 } },
  },
  {
    ...AGENTS_DIR[3],
    status: "away",
    team: "Tier 1",
    since: "for 10 min",
    solvedToday: 15,
    load: { chat: { load: 0, capacity: 3 }, email: { load: 12, capacity: 12 } },
  },
  {
    ...AGENTS_DIR[4],
    status: "offline",
    team: "Tier 1",
    solvedToday: 0,
    load: { chat: { load: 0, capacity: 3 }, email: { load: 2, capacity: 8 } },
  },
  {
    ...AGENTS_DIR[5],
    status: "online",
    team: "Tier 2",
    since: "for 1 h",
    solvedToday: 9,
    load: { chat: { load: 1, capacity: 2 }, email: { load: 5, capacity: 10 } },
  },
]

// ---------------------------------------------------------------------------------------------
// Live chat

const at = (minutesAgo: number) =>
  new Date(new Date(NOW).getTime() - minutesAgo * 60000).toISOString()

/** The visitor's side of a chat in progress. */
export const VISITOR_CHAT: ChatMessage[] = [
  {
    id: "vm1",
    from: "visitor",
    text: "Hi! Does the linen shirt run large?",
    at: at(6),
    status: "read",
  },
  {
    id: "vm2",
    from: "agent",
    author: "Mia Hoffmann",
    authorEmail: "mia@northwind.example",
    text: "Hi Sarah! It's a relaxed fit — most people take their usual size. What do you normally wear?",
    at: at(5),
  },
  {
    id: "vm3",
    from: "visitor",
    text: "Usually M, chest about 98 cm.",
    at: at(4),
    status: "read",
  },
]

/** Canned agent answers the demos reply with. */
export const AGENT_REPLIES = [
  "M is perfect for 98 cm — it'll sit relaxed but not baggy.",
  "Happy to help! Anything else I can do for you?",
  "I've added a note to your order. Have a great day!",
]

export const CONVERSATIONS: ChatConversation[] = [
  {
    id: "cv1",
    status: "active",
    startedAt: at(6),
    unread: 1,
    visitor: {
      name: "Sarah Klein",
      email: "sarah.klein@mail.example",
      location: "Munich, Germany",
      localTime: "10:30 (UTC+1)",
      browser: "Safari 19",
      os: "iOS 20",
      currentPage: "/products/linen-shirt",
      pages: [
        { title: "Linen shirt", url: "/products/linen-shirt", at: at(7) },
        { title: "Size guide", url: "/help/find-your-size", at: at(9) },
        { title: "Apparel", url: "/collections/apparel", at: at(12) },
      ],
      history: [
        { id: "h1", title: "#4710 Exchange for size L", at: "Sep 2" },
        { id: "h2", title: "Chat: discount code", at: "Jun 18" },
      ],
      attributes: [
        { label: "Orders", value: "4" },
        { label: "Lifetime value", value: "€412.00" },
        { label: "Plan", value: "Member" },
      ],
      tags: ["returning", "newsletter"],
    },
    messages: VISITOR_CHAT,
  },
  {
    id: "cv2",
    status: "waiting",
    startedAt: at(3),
    unread: 2,
    visitor: {
      name: "Tom Berger",
      email: "tom.berger@mail.example",
      location: "Vienna, Austria",
      browser: "Firefox 150",
      os: "Windows 12",
      currentPage: "/cart",
      pages: [{ title: "Cart", url: "/cart", at: at(4) }],
    },
    messages: [
      {
        id: "t1",
        from: "visitor",
        text: "My discount code WINTER15 says expired?",
        at: at(3),
      },
      {
        id: "t2",
        from: "visitor",
        text: "It's from your newsletter yesterday",
        at: at(2),
      },
    ],
  },
  {
    id: "cv3",
    status: "waiting",
    startedAt: at(1),
    typing: true,
    visitor: {
      name: "Aylin Demir",
      email: "aylin.demir@mail.example",
      location: "Cologne, Germany",
      browser: "Chrome 148",
      os: "Android 17",
      currentPage: "/account/orders/NW-10391",
    },
    messages: [
      {
        id: "a1",
        from: "visitor",
        text: "Hello, I need to change my delivery address",
        at: at(1),
      },
    ],
  },
  {
    id: "cv4",
    status: "ended",
    startedAt: at(80),
    visitor: {
      name: "Lukas Braun",
      email: "lukas.braun@mail.example",
      location: "Zurich, Switzerland",
    },
    messages: [
      {
        id: "l1",
        from: "visitor",
        text: "Do you ship to Switzerland?",
        at: at(80),
      },
      {
        id: "l2",
        from: "agent",
        author: "Lea Schmitt",
        authorEmail: "lea@northwind.example",
        text: "Yes — duties included, 3–6 days.",
        at: at(79),
      },
      { id: "l3", from: "system", text: "Chat ended · rated 😍", at: at(75) },
    ],
  },
]

// ---------------------------------------------------------------------------------------------
// Surveys

const COMMENTS_GOOD = [
  "Super fast answer, thank you!",
  "Mia was really helpful with the sizing.",
  "Exchange was painless.",
  "Great service as always.",
]
const COMMENTS_BAD = [
  "Took three days to get a reply.",
  "I had to explain my problem twice.",
  "Refund still hasn't arrived.",
]
const CUSTOMERS = [
  "Sarah Klein",
  "Tom Berger",
  "Aylin Demir",
  "Lukas Braun",
  "Nina Vogel",
  "Felix Roth",
  "Hanna Lang",
  "Jan Koch",
]
const CHANNELS = ["Email", "Chat", "Web form", "Phone"]

function responses(kind: "csat" | "nps"): SurveyResponse[] {
  return Array.from({ length: 64 }, (_, i) => {
    const score =
      kind === "csat"
        ? [5, 5, 5, 4, 4, 5, 4, 5, 5, 2, 5, 3, 4, 5, 1, 5, 4, 5, 5, 4][
            between(0, 19)
          ]
        : [10, 9, 9, 10, 8, 7, 6, 9, 3, 10, 8, 5][between(0, 11)]
    const good = kind === "csat" ? score >= 4 : score >= 9
    const author = CUSTOMERS[i % CUSTOMERS.length]
    return {
      id: `${kind}-${i}`,
      score,
      author,
      email: `${author.toLowerCase().replace(" ", ".")}@mail.example`,
      at: `2026-11-${String(1 + (i % 19)).padStart(2, "0")}`,
      comment:
        i % 3 === 0
          ? good
            ? COMMENTS_GOOD[i % COMMENTS_GOOD.length]
            : COMMENTS_BAD[i % COMMENTS_BAD.length]
          : undefined,
      groups: {
        agent: AGENTS_DIR[i % 5].name,
        channel: CHANNELS[i % CHANNELS.length],
      },
    }
  })
}

export const CSAT_RESPONSES = responses("csat")
export const NPS_RESPONSES = responses("nps")

const WEEKS = [
  "Oct 5",
  "Oct 12",
  "Oct 19",
  "Oct 26",
  "Nov 2",
  "Nov 9",
  "Nov 16",
]
export const CSAT_TREND = WEEKS.map((w, i) => ({
  at: w,
  score: [84, 86, 83, 88, 87, 90, 89][i],
}))
export const NPS_TREND = WEEKS.map((w, i) => ({
  at: w,
  score: [31, 34, 29, 38, 41, 39, 44][i],
}))

// ---------------------------------------------------------------------------------------------
// Portal

export const PORTAL_TICKETS: PortalTicket[] = [
  {
    id: "p1",
    number: "#4821",
    subject: "Parcel hasn't moved for 4 days",
    status: "pending",
    awaitingYou: true,
    unread: true,
    createdAt: "2026-11-16T08:12:00Z",
    updatedAt: "2026-11-19T14:02:00Z",
    category: "Shipping & delivery",
    priority: "high",
    assignee: "Mia Hoffmann",
  },
  {
    id: "p2",
    number: "#4799",
    subject: "Exchange linen shirt for size L",
    status: "open",
    createdAt: "2026-11-12T10:00:00Z",
    updatedAt: "2026-11-18T09:30:00Z",
    category: "Returns & refunds",
    assignee: "Lea Schmitt",
  },
  {
    id: "p3",
    number: "#4710",
    subject: "Invoice with company VAT ID",
    status: "solved",
    createdAt: "2026-10-02T11:00:00Z",
    updatedAt: "2026-10-03T08:00:00Z",
    category: "Orders & payment",
    assignee: "Jonas Weber",
  },
  {
    id: "p4",
    number: "#4655",
    subject: "Discount code not applied",
    status: "closed",
    createdAt: "2026-09-14T16:20:00Z",
    updatedAt: "2026-09-21T08:00:00Z",
    category: "Orders & payment",
    assignee: "Noah Fischer",
  },
  {
    id: "p5",
    number: "#4832",
    subject: "Question about wool care",
    status: "open",
    createdAt: "2026-11-19T19:45:00Z",
    updatedAt: "2026-11-19T19:45:00Z",
    category: "Products & care",
  },
]

export const PORTAL_THREAD: ThreadEntry[] = [
  {
    id: "e1",
    kind: "message",
    author: "Sarah Klein",
    role: "requester",
    time: "Nov 16, 9:12 AM",
    body: "Hi, my order NW-10482 has shown “in transit” since Monday. Can you check?",
  },
  {
    id: "e2",
    kind: "event",
    author: "System",
    role: "system",
    time: "Nov 16, 9:12 AM",
    body: "Assigned to Mia Hoffmann",
  },
  {
    id: "e3",
    kind: "note",
    author: "Mia Hoffmann",
    role: "agent",
    time: "Nov 16, 10:01 AM",
    body: "Carrier shows a hub delay in Kassel. Opening an inquiry.",
  },
  {
    id: "e4",
    kind: "message",
    author: "Mia Hoffmann",
    role: "agent",
    time: "Nov 16, 10:05 AM",
    body: "Hi Sarah,\n\nI'm sorry for the wait! The parcel is held at a hub — I've opened an inquiry with the carrier and will update you within 3 business days.\n\nMia",
    attachments: [{ name: "carrier-inquiry.pdf", href: "#", size: "84 KB" }],
  },
  {
    id: "e5",
    kind: "message",
    author: "Mia Hoffmann",
    role: "agent",
    time: "Nov 19, 3:02 PM",
    body: "Good news: the carrier found it and it's out for delivery tomorrow. Can you confirm once it arrives?",
  },
]

// ---------------------------------------------------------------------------------------------
// Dashboard

export const METRICS: SupportMetrics = {
  created: 1284,
  solved: 1311,
  backlog: 142,
  firstResponse: 38,
  resolution: 610,
  slaCompliance: 0.932,
  csat: 89,
}

export const PREVIOUS_METRICS: SupportMetrics = {
  created: 1190,
  solved: 1175,
  backlog: 169,
  firstResponse: 46,
  resolution: 690,
  slaCompliance: 0.904,
  csat: 87,
}

const DAYS = Array.from({ length: 14 }, (_, i) => `Nov ${i + 7}`)
let backlog = 169
export const VOLUME: VolumePoint[] = DAYS.map((d, i) => {
  const weekend = i % 7 === 5 || i % 7 === 6
  const created = weekend ? between(40, 60) : between(85, 120)
  const solved = weekend ? between(30, 55) : between(88, 125)
  backlog = Math.max(80, backlog + created - solved)
  return { at: d, created, solved, backlog }
})

export const SPARKLINES = {
  created: VOLUME.map((v) => v.created),
  solved: VOLUME.map((v) => v.solved),
  backlog: VOLUME.map((v) => v.backlog!),
  firstResponse: [52, 48, 47, 45, 44, 41, 43, 40, 39, 41, 38, 37, 38, 38],
  slaCompliance: [
    0.9, 0.91, 0.9, 0.92, 0.93, 0.92, 0.93, 0.94, 0.93, 0.92, 0.94, 0.93, 0.93,
    0.93,
  ],
  csat: [86, 87, 88, 86, 89, 88, 90, 89, 88, 89, 90, 89, 89, 89],
}

export const CHANNEL_SPLIT = [
  { channel: "Email", tickets: 612 },
  { channel: "Chat", tickets: 388 },
  { channel: "Web form", tickets: 194 },
  { channel: "Phone", tickets: 90 },
]

export const LEADERBOARD: AgentStats[] = AGENTS_DIR.map((u, i) => ({
  name: u.name,
  email: u.email,
  solved: [312, 268, 201, 244, 156, 130][i],
  firstResponse: [22, 41, 35, 28, 64, 50][i],
  csat: [94, 88, 91, 86, 79, 92][i],
}))

// ---------------------------------------------------------------------------------------------
// A simulated chat for the demos: replies arrive after a short "typing…".

let seq = 0
const nextMessageId = () => `sim-${++seq}`

/** The visitor side of a simulated chat: sending makes "Mia" type and answer. */
export function useChatSimulation(initial: ChatMessage[] = []) {
  const [messages, setMessages] = React.useState(initial)
  const [typing, setTyping] = React.useState<string>()
  const [ended, setEnded] = React.useState(false)
  const replies = React.useRef(0)
  const send = (text: string, files: File[]) => {
    const stamp = new Date(new Date(NOW).getTime() + seq * 30000).toISOString()
    setMessages((m) => [
      ...m,
      {
        id: nextMessageId(),
        from: "visitor",
        text,
        at: stamp,
        status: "sent",
        attachments: files.map((f) => ({
          name: f.name,
          size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
        })),
      },
    ])
    setTimeout(() => setTyping("Mia Hoffmann"), 500)
    setTimeout(() => {
      setTyping(undefined)
      setMessages((m) => [
        ...m.map((x) =>
          x.from === "visitor" ? { ...x, status: "read" as const } : x
        ),
        {
          id: nextMessageId(),
          from: "agent",
          author: "Mia Hoffmann",
          authorEmail: "mia@northwind.example",
          text: AGENT_REPLIES[replies.current++ % AGENT_REPLIES.length],
          at: new Date(new Date(stamp).getTime() + 60000).toISOString(),
        },
      ])
    }, 1800)
  }
  return { messages, typing, ended, send, end: () => setEnded(true) }
}
