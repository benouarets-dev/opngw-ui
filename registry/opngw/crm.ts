// The shared model of the CRM items: people, companies, deals in pipelines, activities and tasks,
// the lifecycle stages with their labels and tones, and the formatting helpers. Plain data, no
// fetching: the application loads records and passes them in.

/* ------------------------------------------------------------------------------------------------
 * Records
 * ---------------------------------------------------------------------------------------------- */

/** A user of the CRM: a sales rep, a manager or a teammate. */
export interface CrmUser {
  id: string
  name: string
  email: string
  /** E.g. "SMB", "Mid-Market", "Enterprise". */
  team?: string
  title?: string
}

/** The kinds of records the CRM knows. */
export type CrmObjectType = "person" | "company" | "deal" | "ticket"

/** Where a person or company stands in the customer lifecycle. */
export type LifecycleStage =
  | "subscriber"
  | "lead"
  | "mql"
  | "sql"
  | "opportunity"
  | "customer"
  | "evangelist"
  | "churned"

export const LIFECYCLE_STAGES: LifecycleStage[] = [
  "subscriber",
  "lead",
  "mql",
  "sql",
  "opportunity",
  "customer",
  "evangelist",
  "churned",
]

export const LIFECYCLE_LABELS: Record<LifecycleStage, string> = {
  subscriber: "Subscriber",
  lead: "Lead",
  mql: "Marketing qualified",
  sql: "Sales qualified",
  opportunity: "Opportunity",
  customer: "Customer",
  evangelist: "Evangelist",
  churned: "Churned",
}

/** The tone of a lifecycle stage pill (status tokens, always shown with the label). */
export const LIFECYCLE_TONES: Record<LifecycleStage, string> = {
  subscriber: "bg-muted text-muted-foreground",
  lead: "bg-muted text-foreground",
  mql: "bg-info/10 text-info",
  sql: "bg-info/15 text-info",
  opportunity: "bg-warning/10 text-warning",
  customer: "bg-success/10 text-success",
  evangelist: "bg-primary/10 text-primary",
  churned: "bg-destructive/10 text-destructive",
}

/** A company (account). */
export interface CrmCompany {
  id: string
  name: string
  domain: string
  industry: string
  /** Number of employees. */
  employees: number
  /** Annual revenue in the currency's main unit. */
  revenue?: number
  city: string
  country: string
  ownerId: string
  lifecycle: LifecycleStage
  /** ISO date. */
  createdAt: string
  /** ISO date-time of the last logged activity. */
  lastActivityAt?: string
  tags?: string[]
  /** Free custom properties by key. */
  properties?: Record<string, unknown>
}

/** A person (contact). */
export interface CrmContact {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  title?: string
  companyId?: string
  ownerId: string
  lifecycle: LifecycleStage
  /** Lead score 0–100. */
  score?: number
  /** Where the person came from: "Website", "Webinar", "Referral", … */
  source?: string
  city?: string
  country?: string
  linkedin?: string
  createdAt: string
  lastActivityAt?: string
  tags?: string[]
  properties?: Record<string, unknown>
}

/** Whether a stage is still open or closes the deal as won or lost. */
export type StageKind = "open" | "won" | "lost"

/** A stage of a deal pipeline. */
export interface CrmStage {
  id: string
  name: string
  /** Win probability 0–1, for the weighted total. */
  probability: number
  kind: StageKind
  /** Days in this stage after which a deal counts as rotting. */
  rotDays?: number
}

/** A deal pipeline with its ordered stages. */
export interface CrmPipeline {
  id: string
  name: string
  stages: CrmStage[]
}

export type DealPriority = "low" | "medium" | "high"

/** A deal (opportunity). */
export interface CrmDeal {
  id: string
  name: string
  /** Amount in the currency's main unit. */
  amount: number
  pipelineId: string
  stageId: string
  ownerId: string
  companyId?: string
  contactIds?: string[]
  /** ISO date of the expected (or actual) close. */
  closeDate: string
  createdAt: string
  /** ISO date the deal entered its current stage. */
  stageEnteredAt: string
  priority?: DealPriority
  /** Why a closed deal was won or lost. */
  reason?: string
  /** Forecast category set by the rep; defaults from the stage. */
  forecast?: ForecastCategory
  tags?: string[]
  properties?: Record<string, unknown>
}

/** The forecast categories of a deal. */
export type ForecastCategory =
  "pipeline" | "best" | "commit" | "won" | "omitted"

export const FORECAST_LABELS: Record<ForecastCategory, string> = {
  pipeline: "Pipeline",
  best: "Best case",
  commit: "Commit",
  won: "Closed won",
  omitted: "Omitted",
}

/** A ticket (support case) linked to a record. */
export interface CrmTicket {
  id: string
  subject: string
  status: "new" | "open" | "pending" | "closed"
  priority?: DealPriority
  createdAt: string
  ownerId?: string
}

/* ------------------------------------------------------------------------------------------------
 * Activities and tasks
 * ---------------------------------------------------------------------------------------------- */

export type ActivityType =
  "email" | "call" | "meeting" | "note" | "task" | "stage" | "form" | "deal"

export const ACTIVITY_TYPES: ActivityType[] = [
  "email",
  "call",
  "meeting",
  "note",
  "task",
  "stage",
  "form",
  "deal",
]

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  email: "Email",
  call: "Call",
  meeting: "Meeting",
  note: "Note",
  task: "Task",
  stage: "Stage change",
  form: "Form submission",
  deal: "Deal created",
}

/** The outcome of a call. */
export type CallOutcome =
  "connected" | "left-voicemail" | "no-answer" | "busy" | "wrong-number"

export const CALL_OUTCOME_LABELS: Record<CallOutcome, string> = {
  connected: "Connected",
  "left-voicemail": "Left voicemail",
  "no-answer": "No answer",
  busy: "Busy",
  "wrong-number": "Wrong number",
}

/** A comment on an activity; `@[Name](userId)` marks a mention. */
export interface CrmComment {
  id: string
  authorId: string
  at: string
  body: string
}

/** One entry of a record's timeline. */
export interface CrmActivity {
  id: string
  type: ActivityType
  /** ISO date-time. */
  at: string
  actorId?: string
  subject?: string
  body?: string
  contactId?: string
  companyId?: string
  dealId?: string
  pinned?: boolean
  /** Emails and calls. */
  direction?: "in" | "out"
  /** Calls and meetings, in minutes. */
  duration?: number
  outcome?: CallOutcome
  /** Emails: how often the recipient opened it. */
  opens?: number
  /** Stage changes. */
  fromStage?: string
  toStage?: string
  /** Form submissions: the form's name and fields. */
  form?: { name: string; fields: Record<string, string> }
  /** Tasks: done or not. */
  done?: boolean
  comments?: CrmComment[]
}

export type TaskType = "call" | "email" | "todo" | "linkedin" | "meeting"

export const TASK_TYPES: TaskType[] = [
  "call",
  "email",
  "linkedin",
  "meeting",
  "todo",
]

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  call: "Call",
  email: "Email",
  todo: "To-do",
  linkedin: "LinkedIn",
  meeting: "Meeting",
}

/** A sales task. */
export interface CrmTask {
  id: string
  title: string
  type: TaskType
  /** ISO date-time. */
  due: string
  priority?: DealPriority
  ownerId: string
  contactId?: string
  companyId?: string
  dealId?: string
  notes?: string
  done?: boolean
  /** The outcome noted when completing it. */
  outcome?: string
}

export const PRIORITY_LABELS: Record<DealPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
}

export const PRIORITY_TONES: Record<DealPriority, string> = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-info/10 text-info",
  high: "bg-destructive/10 text-destructive",
}

/* ------------------------------------------------------------------------------------------------
 * Formatting
 * ---------------------------------------------------------------------------------------------- */

/** Fills `{name}` placeholders. */
export function fill(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}

/** Formats an amount in a currency; `compact` gives "€12.5K". */
export function formatMoney(
  amount: number,
  {
    locale = "en-US",
    currency = "USD",
    compact = false,
  }: { locale?: string; currency?: string; compact?: boolean } = {}
): string {
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(amount)
}

/** Formats a number. */
export function formatNumber(
  value: number,
  locale = "en-US",
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(locale ?? "en-US", options).format(value)
}

/** Formats a share 0–1 as a percentage. */
export function formatPercent(share: number, locale = "en-US", digits = 0) {
  return new Intl.NumberFormat(locale ?? "en-US", {
    style: "percent",
    maximumFractionDigits: digits,
  }).format(share)
}

/** Formats an ISO date (or date-time) as a date, in UTC so the server and browser agree. */
export function formatDate(
  iso: string,
  locale = "en-US",
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    timeZone: "UTC",
    ...options,
  }).format(date)
}

/** Formats the time of an ISO date-time ("14:30"), in UTC unless a time zone is given. */
export function formatTime(iso: string, locale = "en-US", timeZone = "UTC") {
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso))
}

/** Formats minutes as "1 h 05 min" or "25 min". */
export function formatDuration(
  minutes: number,
  units = { h: "h", min: "min" }
) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (!h) return `${m} ${units.min}`
  return `${h} ${units.h}${m ? ` ${String(m).padStart(2, "0")} ${units.min}` : ""}`
}

/** Whole days from `from` to `to` (ISO dates or date-times). */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(from.length === 10 ? `${from}T00:00:00Z` : from)
  const b = Date.parse(to.length === 10 ? `${to}T00:00:00Z` : to)
  return Math.floor((b - a) / 86_400_000)
}

/** "3 days ago", "in 2 days", "today", relative to `now`. */
export function formatRelative(iso: string, now: string, locale = "en-US") {
  const days = daysBetween(now.slice(0, 10), iso.slice(0, 10))
  const rtf = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
  })
  if (Math.abs(days) >= 60) return rtf.format(Math.round(days / 30), "month")
  if (Math.abs(days) >= 14) return rtf.format(Math.round(days / 7), "week")
  return rtf.format(days, "day")
}

/** The full name of a person. */
export function fullName(contact: Pick<CrmContact, "firstName" | "lastName">) {
  return `${contact.firstName} ${contact.lastName}`.trim()
}

/** The probability of a deal: its stage's unless overridden by the `probability` property. */
export function dealProbability(deal: CrmDeal, pipeline?: CrmPipeline) {
  const custom = deal.properties?.probability
  if (typeof custom === "number") return custom
  return pipeline?.stages.find((s) => s.id === deal.stageId)?.probability ?? 0
}

/** The forecast category of a deal, from its stage unless the rep set one. */
export function forecastCategory(
  deal: CrmDeal,
  pipeline?: CrmPipeline
): ForecastCategory {
  if (deal.forecast) return deal.forecast
  const stage = pipeline?.stages.find((s) => s.id === deal.stageId)
  if (!stage) return "pipeline"
  if (stage.kind === "won") return "won"
  if (stage.kind === "lost") return "omitted"
  if (stage.probability >= 0.75) return "commit"
  if (stage.probability >= 0.4) return "best"
  return "pipeline"
}

/** Merges partial labels with defaults one level deep (nested records are merged too). */
export function mergeLabels<T extends object>(
  defaults: T,
  custom?: Partial<T>
): T {
  if (!custom) return defaults
  const out = { ...defaults } as Record<string, unknown>
  for (const [key, value] of Object.entries(custom)) {
    const base = (defaults as Record<string, unknown>)[key]
    out[key] =
      base && typeof base === "object" && value && typeof value === "object"
        ? { ...base, ...value }
        : value
  }
  return out as T
}

/** Looks up a record by id in a list (a tiny helper the items share). */
export function byId<T extends { id: string }>(
  list: T[] | undefined,
  id?: string
) {
  return id ? list?.find((x) => x.id === id) : undefined
}
