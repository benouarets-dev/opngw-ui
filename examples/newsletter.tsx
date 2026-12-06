// Mock data of the newsletter examples and blocks: lists, segments, subscribers with consent
// records, campaigns and one campaign's statistics. Plain data, so Server Component examples can
// pass it to client items.
import type * as React from "react"

import type {
  Campaign,
  CampaignTotals,
  NewsletterList,
  NewsletterSegment,
  SegmentField,
  Subscriber,
  SubscriberStatus,
} from "@/components/opngw/newsletter-shared"

/** "Now" of the examples, so relative dates stay stable. */
export const NEWSLETTER_NOW = "2026-12-06T10:00:00Z"

export const newsletterLists: NewsletterList[] = [
  {
    id: "product",
    name: "Product news",
    description: "Releases and features, once a month.",
    count: 4812,
    public: true,
  },
  {
    id: "engineering",
    name: "Engineering blog",
    description: "Deep dives from the team, every two weeks.",
    count: 2190,
    public: true,
  },
  {
    id: "events",
    name: "Events",
    description: "Community calls and meetups near you.",
    count: 734,
    public: true,
  },
  {
    id: "beta",
    name: "Beta testers",
    description: "Invite-only early access.",
    count: 118,
    public: false,
  },
]

export const newsletterTags = ["customer", "trial", "vip", "speaker", "churned"]

export const segmentFields: SegmentField[] = [
  { key: "email", label: "Email", type: "text" },
  { key: "name", label: "Name", type: "text" },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "confirmed", label: "Confirmed" },
      { value: "pending", label: "Pending" },
      { value: "unsubscribed", label: "Unsubscribed" },
    ],
  },
  {
    key: "country",
    label: "Country",
    type: "select",
    options: [
      { value: "DE", label: "Germany" },
      { value: "AT", label: "Austria" },
      { value: "FR", label: "France" },
      { value: "US", label: "United States" },
    ],
  },
  { key: "company", label: "Company", type: "text" },
  { key: "signup_date", label: "Signup date", type: "date" },
  { key: "tag", label: "Tag", type: "tag" },
]

export const newsletterSegments: NewsletterSegment[] = [
  {
    id: "active-de",
    name: "Active in Germany",
    match: "all",
    listId: "product",
    count: 1288,
    rules: [
      { id: "r1", field: "country", operator: "is", value: "DE" },
      { id: "r2", field: "tag", operator: "not_has_tag", value: "churned" },
    ],
  },
  {
    id: "customers",
    name: "Paying customers",
    match: "any",
    count: 962,
    rules: [
      { id: "r3", field: "tag", operator: "has_tag", value: "customer" },
      { id: "r4", field: "tag", operator: "has_tag", value: "vip" },
    ],
  },
  {
    id: "new",
    name: "Joined this quarter",
    match: "all",
    count: 407,
    rules: [
      {
        id: "r5",
        field: "signup_date",
        operator: "after",
        value: "2026-10-01",
      },
    ],
  },
]

const FIRST = [
  "Maya",
  "Jonas",
  "Lea",
  "Arjun",
  "Sofia",
  "Noah",
  "Emma",
  "Luca",
  "Hannah",
  "Mateo",
  "Ines",
  "Felix",
  "Yuki",
  "Omar",
  "Clara",
  "Theo",
  "Amara",
  "Paul",
  "Nora",
  "Elias",
  "Zoe",
  "Karim",
  "Mila",
  "Finn",
  "Ana",
  "David",
  "Lina",
  "Ben",
  "Rosa",
  "Tom",
  "Ida",
  "Leon",
]
const LAST = [
  "Becker",
  "Okafor",
  "Schmidt",
  "Patel",
  "Rossi",
  "Weber",
  "Dubois",
  "Novak",
]
const STATUSES: SubscriberStatus[] = [
  "confirmed",
  "confirmed",
  "confirmed",
  "pending",
  "confirmed",
  "unsubscribed",
  "confirmed",
  "bounced",
  "confirmed",
  "complained",
]
const SOURCES = [
  "Signup form: footer",
  "Signup form: blog",
  "CSV import",
  "Checkout",
  "API",
]
const COUNTRIES = ["DE", "AT", "FR", "US"]
const LIST_IDS = newsletterLists.map((l) => l.id)

/** 32 subscribers, newest first, deterministic. */
export const subscribers: Subscriber[] = FIRST.map((first, i) => {
  const last = LAST[i % LAST.length]
  const status = STATUSES[i % STATUSES.length]
  const day = 28 - (i % 28)
  const month = 11 - Math.floor(i / 12)
  const at = `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(8 + (i % 10)).padStart(2, "0")}:1${i % 10}:00Z`
  const confirmed = status !== "pending"
  return {
    id: `sub-${i + 1}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
    name: `${first} ${last}`,
    status,
    lists: [LIST_IDS[i % 3], ...(i % 4 === 0 ? [LIST_IDS[3]] : [])],
    tags: [
      ...(i % 3 === 0 ? ["customer"] : []),
      ...(i % 5 === 0 ? ["vip"] : []),
      ...(i % 7 === 0 ? ["trial"] : []),
    ],
    fields: {
      country: COUNTRIES[i % COUNTRIES.length],
      company: i % 2 ? "Northwind" : "Acme",
    },
    consent: {
      source: SOURCES[i % SOURCES.length],
      ip: `203.0.113.${10 + i}`,
      at,
      confirmedAt: confirmed
        ? at.replace(
            /T(\d\d)/,
            (_m, h: string) => `T${String(Number(h) + 1).padStart(2, "0")}`
          )
        : undefined,
      text: "I want to receive the Northwind newsletter and accept the privacy policy.",
    },
    lastActivityAt: confirmed ? "2026-12-02T09:30:00Z" : undefined,
  }
})

const totals = (
  sent: number,
  opens: number,
  clicks: number
): CampaignTotals => ({
  sent,
  delivered: Math.round(sent * 0.986),
  opens,
  clicks,
  bounces: Math.round(sent * 0.014),
  unsubscribes: Math.round(sent * 0.003),
  complaints: Math.round(sent * 0.0004),
})

export const campaigns: Campaign[] = [
  {
    id: "c-43",
    name: "Notes #43: year in review",
    subject: "Northwind Notes #43: our year in review",
    status: "draft",
    audience: "Product news",
    updatedAt: "2026-12-05T16:20:00Z",
  },
  {
    id: "c-44",
    name: "Community call invite",
    subject: "Join our December community call",
    status: "scheduled",
    audience: "Events",
    recipients: 734,
    scheduledAt: "2026-12-10T09:00:00Z",
    updatedAt: "2026-12-04T11:00:00Z",
  },
  {
    id: "c-42",
    name: "Notes #42: faster builds",
    subject: "Northwind Notes #42: faster builds, new regions",
    status: "sent",
    audience: "Product news",
    recipients: 4790,
    sentAt: "2026-11-20T09:00:00Z",
    updatedAt: "2026-11-20T09:00:00Z",
    totals: totals(4790, 2203, 588),
  },
  {
    id: "c-41",
    name: "Engineering: build cache",
    subject: "How we made builds 40 % faster",
    status: "sending",
    audience: "Engineering blog › Active in Germany",
    recipients: 2190,
    sentAt: "2026-12-06T09:45:00Z",
    updatedAt: "2026-12-06T09:45:00Z",
    totals: { ...totals(1320, 211, 40), sent: 1320 },
  },
  {
    id: "c-40",
    name: "Notes #41: regions",
    subject: "Northwind Notes #41: Frankfurt is live",
    status: "sent",
    audience: "Product news",
    recipients: 4655,
    sentAt: "2026-10-22T09:00:00Z",
    updatedAt: "2026-10-22T09:00:00Z",
    totals: totals(4655, 1987, 455),
  },
  {
    id: "c-39",
    name: "Beta: database branches",
    subject: "You're in: database branches beta",
    status: "sent",
    audience: "Beta testers",
    recipients: 118,
    sentAt: "2026-10-02T14:00:00Z",
    updatedAt: "2026-10-02T14:00:00Z",
    totals: totals(118, 94, 61),
  },
]

/** The statistics of campaign #42 ("c-42"). */
export const campaignStats = {
  totals: totals(4790, 2203, 588),
  /** Opens and clicks per hour over the first two days, pre-formatted x labels. */
  series: Array.from({ length: 24 }, (_, i) => {
    const hour = i * 2
    const decay = Math.exp(-i / 5)
    return {
      at: `${hour < 24 ? "Nov 20" : "Nov 21"} ${String(hour % 24).padStart(2, "0")}:00`,
      opens: Math.round(620 * decay + 12),
      clicks: Math.round(170 * decay + 3),
    }
  }),
  links: [
    { url: "https://example.com/blog/build-cache", clicks: 312 },
    { url: "https://example.com/newsletter/latest", clicks: 101 },
    { url: "https://example.com/events", clicks: 87 },
    { url: "https://github.com/northwind", clicks: 52 },
    { url: "https://mastodon.social/@northwind", clicks: 36 },
  ],
}

/** The frame of the public newsletter pages: the sender's name, a centred column, the footer. */
export function NewsletterPublicShell({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="flex h-14 items-center justify-center border-b bg-background px-4 font-semibold">
        Northwind Notes
      </header>
      <main className="@container mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-4 py-10">
        {children}
      </main>
      <footer className="px-4 py-6 text-center text-xs text-muted-foreground">
        Northwind Labs GmbH · Torstraße 12 · 10119 Berlin, Germany ·{" "}
        <a href="/privacy" className="underline underline-offset-2">
          Privacy policy
        </a>
      </footer>
    </div>
  )
}
