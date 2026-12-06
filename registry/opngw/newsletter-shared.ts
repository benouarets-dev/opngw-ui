// Shared types and helpers of the newsletter items: subscribers with their consent record,
// lists and segments, campaigns and their statistics. No "use client": the types and formatters
// are used by Server Components too.

/** Where a subscriber stands. */
export type SubscriberStatus =
  "pending" | "confirmed" | "unsubscribed" | "bounced" | "complained"

/** The statuses in their usual order. */
export const SUBSCRIBER_STATUSES: SubscriberStatus[] = [
  "pending",
  "confirmed",
  "unsubscribed",
  "bounced",
  "complained",
]

export const SUBSCRIBER_STATUS_LABELS: Record<SubscriberStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  unsubscribed: "Unsubscribed",
  bounced: "Bounced",
  complained: "Complained",
}

/** The status tones (`StatusBadge` / `StatusDot`): the state is always named in text too. */
export const SUBSCRIBER_STATUS_TONES: Record<
  SubscriberStatus,
  "success" | "warning" | "danger" | "neutral" | "info"
> = {
  pending: "warning",
  confirmed: "success",
  unsubscribed: "neutral",
  bounced: "danger",
  complained: "danger",
}

/** The consent record of a subscription (GDPR: who agreed to what, when and how). */
export interface SubscriberConsent {
  /** Where the subscription came from, e.g. "Signup form: footer", "CSV import", "API". */
  source: string
  /** The IP address the signup was sent from. */
  ip?: string
  /** ISO time of the signup. */
  at: string
  /** ISO time the double opt-in link was clicked. */
  confirmedAt?: string
  /** The consent text the subscriber agreed to. */
  text?: string
}

/** A subscriber. */
export interface Subscriber {
  id: string
  email: string
  name?: string
  status: SubscriberStatus
  /** The ids of the lists the subscriber is on. */
  lists: string[]
  tags: string[]
  /** Custom fields, e.g. `{ company: "Acme", country: "DE" }`. */
  fields?: Record<string, string>
  consent: SubscriberConsent
  /** ISO time of the last open or click. */
  lastActivityAt?: string
}

/** A list (audience) subscribers opt into. */
export interface NewsletterList {
  id: string
  name: string
  description?: string
  /** Confirmed subscribers. */
  count: number
  /** Whether the public forms offer the list. */
  public?: boolean
}

/** The operators of a segment rule. */
export type SegmentOperator =
  | "is"
  | "is_not"
  | "contains"
  | "not_contains"
  | "has_tag"
  | "not_has_tag"
  | "before"
  | "after"

/** One condition of a segment. */
export interface SegmentRule {
  id: string
  /** A field key (`email`, `status`, `country`, `signup_date` …) or `tag`. */
  field: string
  operator: SegmentOperator
  value: string
}

/** A saved filter over subscribers. */
export interface NewsletterSegment {
  id: string
  name: string
  /** All rules (`all`) or any rule (`any`) must match. */
  match: "all" | "any"
  rules: SegmentRule[]
  /** Matching subscribers, as counted by the server. */
  count: number
  /** The list the segment narrows; all subscribers when empty. */
  listId?: string
}

/** A field the segment rule builder offers. */
export interface SegmentField {
  key: string
  label: string
  type: "text" | "date" | "select" | "tag"
  /** The choices of a select field. */
  options?: { value: string; label: string }[]
}

/** Where a campaign stands. */
export type CampaignStatus = "draft" | "scheduled" | "sending" | "sent"

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  sending: "Sending",
  sent: "Sent",
}

export const CAMPAIGN_STATUS_TONES: Record<
  CampaignStatus,
  "success" | "warning" | "danger" | "neutral" | "info"
> = {
  draft: "neutral",
  scheduled: "info",
  sending: "warning",
  sent: "success",
}

/** The headline figures of a campaign (absolute numbers; rates are derived). */
export interface CampaignTotals {
  sent: number
  delivered: number
  /** Unique opens. */
  opens: number
  /** Unique clicks. */
  clicks: number
  bounces: number
  unsubscribes: number
  complaints: number
}

/** A campaign as the list shows it. */
export interface Campaign {
  id: string
  name: string
  subject: string
  status: CampaignStatus
  /** The audience's name, e.g. "Product news" or "Product news › Active in DE". */
  audience: string
  /** Recipients (planned or sent). */
  recipients?: number
  /** ISO time it is scheduled for. */
  scheduledAt?: string
  /** ISO time it was sent (or started sending). */
  sentAt?: string
  updatedAt: string
  /** Figures once sending started. */
  totals?: CampaignTotals
}

/** `{name}` placeholders in a text. */
export function fmt(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in values ? String(values[k]) : m
  )
}

/** A share as a percentage text, e.g. "42.1 %"; "–" without a base. */
export function formatRate(part: number, whole: number, locale = "en-US") {
  if (!whole) return "–"
  return new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(part / whole)
}

/** A date and time in a locale and time zone. */
export function formatNewsletterDate(
  iso: string | undefined,
  locale = "en-US",
  timeZone = "UTC",
  withTime = true
) {
  if (!iso) return "–"
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "–"
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
    timeZone,
  }).format(date)
}

/** A number in a locale. */
export function formatCount(value: number, locale = "en-US") {
  return new Intl.NumberFormat(locale).format(value)
}
