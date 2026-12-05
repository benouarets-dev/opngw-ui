"use client"

import {
  ArrowRightLeftIcon,
  BanIcon,
  CheckIcon,
  MoreHorizontalIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import * as React from "react"

import {
  type CrmPipeline,
  type CrmUser,
  fill,
  formatRelative,
  mergeLabels,
} from "@/components/opngw/crm"
import { OwnerPicker, ScoreBadge } from "@/components/opngw/crm-badges"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------------------------------------
 * Model and scoring
 * ---------------------------------------------------------------------------------------------- */

/** The qualification status of a lead. */
export type LeadStatus =
  "new" | "open" | "mql" | "sql" | "unqualified" | "converted"

export const LEAD_STATUSES: LeadStatus[] = [
  "new",
  "open",
  "mql",
  "sql",
  "unqualified",
  "converted",
]

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  open: "Working",
  mql: "MQL",
  sql: "SQL",
  unqualified: "Unqualified",
  converted: "Converted",
}

const STATUS_TONES: Record<LeadStatus, string> = {
  new: "bg-muted text-foreground",
  open: "bg-info/10 text-info",
  mql: "bg-warning/10 text-warning",
  sql: "bg-success/10 text-success",
  unqualified: "bg-destructive/10 text-destructive",
  converted: "bg-primary/10 text-primary",
}

/** A lead: who they are (properties) and what they did (event counts). */
export interface Lead {
  id: string
  name: string
  email: string
  company?: string
  title?: string
  source?: string
  ownerId?: string
  status: LeadStatus
  createdAt: string
  lastActivityAt?: string
  /** Demographic / firmographic properties: country, employees, industry, title… */
  properties: Record<string, string | number | undefined>
  /** Behaviour: how often each event happened in the scoring window. */
  events: Record<string, number>
}

export type RuleOperator = "is" | "is-not" | "contains" | "gte" | "lte"

/** A scoring rule: points when a property matches (demographic) or an event happened (behavioural). */
export interface ScoreRule {
  id: string
  kind: "demographic" | "behavioral"
  /** Demographic: the property key; behavioural: the event key. */
  field: string
  operator: RuleOperator
  /** Demographic: the value to compare; behavioural: the minimum count. */
  value: string | number
  /** Points added (negative to subtract). */
  points: number
}

/** A field a rule can test, with a label for the editor. */
export interface ScoreField {
  key: string
  label: string
  kind: "demographic" | "behavioral"
  /** For demographic fields: suggested values. */
  options?: string[]
  numeric?: boolean
}

/** Qualification thresholds. */
export interface ScoreThresholds {
  mql: number
  sql: number
}

function matches(rule: ScoreRule, lead: Lead) {
  if (rule.kind === "behavioral") {
    const count = lead.events[rule.field] ?? 0
    const n = Number(rule.value)
    return rule.operator === "lte" ? count <= n : count >= n
  }
  const raw = lead.properties[rule.field]
  if (raw === undefined) return rule.operator === "is-not"
  const a = String(raw).toLowerCase()
  const b = String(rule.value).toLowerCase()
  switch (rule.operator) {
    case "is":
      return a === b
    case "is-not":
      return a !== b
    case "contains":
      return a.includes(b)
    case "gte":
      return Number(raw) >= Number(rule.value)
    case "lte":
      return Number(raw) <= Number(rule.value)
  }
}

/** The score of a lead (clamped to 0–100) and the rules that matched, by kind. */
export function scoreLead(lead: Lead, rules: ScoreRule[]) {
  const hits = rules.filter((r) => matches(r, lead))
  const demographic = hits
    .filter((r) => r.kind === "demographic")
    .reduce((s, r) => s + r.points, 0)
  const behavioral = hits
    .filter((r) => r.kind === "behavioral")
    .reduce((s, r) => s + r.points, 0)
  return {
    score: Math.max(0, Math.min(100, demographic + behavioral)),
    demographic,
    behavioral,
    hits,
  }
}

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ---------------------------------------------------------------------------------------------- */

/** The texts of the lead list and the rules editor. */
export interface LeadScoringLabels {
  statuses: Record<LeadStatus, string>
  operators: Record<RuleOperator, string>
  /** Behavioural operators read differently: "at least", "at most". */
  countOperators: { gte: string; lte: string }
  leads: string
  lead: string
  score: string
  status: string
  owner: string
  source: string
  lastActivity: string
  selectAll: string
  /** `{name}`. */
  select: string
  /** `{count}` selected. */
  selected: string
  all: string
  hot: string
  /** `{name}`. */
  explain: string
  demographic: string
  behavioral: string
  noRules: string
  /** `{points}`. */
  points: string
  /** `{name}`. */
  actions: string
  /** The header of the actions column. */
  actionsColumn: string
  markMql: string
  markSql: string
  disqualify: string
  convert: string
  assign: string
  empty: string
  convertDialog: {
    title: string
    description: string
    contact: string
    company: string
    deal: string
    dealName: string
    amount: string
    pipeline: string
    submit: string
    cancel: string
  }
  rules: {
    title: string
    description: string
    demographic: string
    demographicHint: string
    behavioral: string
    behavioralHint: string
    field: string
    operator: string
    value: string
    count: string
    points: string
    add: string
    remove: string
    thresholds: string
    mql: string
    sql: string
    /** `{count}` leads. */
    preview: string
    max: string
  }
}

export const LEAD_SCORING_LABELS: LeadScoringLabels = {
  statuses: LEAD_STATUS_LABELS,
  operators: {
    is: "is",
    "is-not": "is not",
    contains: "contains",
    gte: "≥",
    lte: "≤",
  },
  countOperators: { gte: "at least", lte: "at most" },
  leads: "Leads",
  lead: "Lead",
  score: "Score",
  status: "Status",
  owner: "Owner",
  source: "Source",
  lastActivity: "Last activity",
  selectAll: "Select all leads",
  select: "Select {name}",
  selected: "{count} selected",
  all: "All",
  hot: "Hot",
  explain: "Why {name} scores this",
  demographic: "Fit (demographic)",
  behavioral: "Engagement (behavioural)",
  noRules: "No rule matched.",
  points: "{points} pts",
  actions: "Actions for {name}",
  actionsColumn: "Actions",
  markMql: "Mark as MQL",
  markSql: "Mark as SQL",
  disqualify: "Disqualify",
  convert: "Convert…",
  assign: "Assign",
  empty: "No leads match.",
  convertDialog: {
    title: "Convert {name}",
    description: "Creates a contact (and its company) and optionally a deal.",
    contact: "Create contact",
    company: "Create or link company",
    deal: "Create a deal",
    dealName: "Deal name",
    amount: "Amount",
    pipeline: "Pipeline",
    submit: "Convert",
    cancel: "Cancel",
  },
  rules: {
    title: "Lead scoring rules",
    description: "Points add up to a score from 0 to 100.",
    demographic: "Fit (demographic)",
    demographicHint: "Who the lead is: company size, industry, role, country.",
    behavioral: "Engagement (behavioural)",
    behavioralHint: "What the lead did in the last 30 days.",
    field: "Property",
    operator: "Operator",
    value: "Value",
    count: "Times",
    points: "Points",
    add: "Add rule",
    remove: "Remove rule",
    thresholds: "Qualification",
    mql: "MQL from",
    sql: "SQL from",
    preview: "{count} leads",
    max: "Max. {points} pts",
  },
}

/* ------------------------------------------------------------------------------------------------
 * Lead list
 * ---------------------------------------------------------------------------------------------- */

/** What `onConvert` receives. */
export interface LeadConversion {
  leadId: string
  createCompany: boolean
  deal?: { name: string; amount: number; pipelineId: string }
}

/**
 * A leads table (HubSpot / Salesforce leads): score badges with a popover that explains the score
 * from the demographic and behavioural rules, qualification status (MQL, SQL, unqualified), owner,
 * source and last activity; tabs per status, sorting by score, bulk qualify / assign, and
 * "convert" to a contact (and company) with an optional deal.
 *
 * Statuses change through `onStatusChange`; `leads` stays the source of truth. Variants:
 * `density`; `tabs` on or off; `explain` "popover" or "inline" (score breakdown bars in the row).
 */
export function LeadList({
  leads,
  rules,
  fields = [],
  thresholds = { mql: 50, sql: 75 },
  users = [],
  pipelines = [],
  now,
  onStatusChange,
  onOwnerChange,
  onConvert,
  onOpen,
  tabs = true,
  explain = "popover",
  density = "default",
  locale = "en-US",
  currency = "EUR",
  labels: custom,
  className,
}: {
  leads: Lead[]
  rules: ScoreRule[]
  /** Names of the rule fields, for the explanation. */
  fields?: ScoreField[]
  thresholds?: ScoreThresholds
  users?: CrmUser[]
  pipelines?: CrmPipeline[]
  now: string
  onStatusChange?: (ids: string[], status: LeadStatus) => void
  onOwnerChange?: (ids: string[], ownerId: string) => void
  onConvert?: (conversion: LeadConversion) => void
  onOpen?: (id: string) => void
  tabs?: boolean
  explain?: "popover" | "inline"
  density?: "default" | "compact"
  locale?: string
  currency?: string
  labels?: Partial<LeadScoringLabels>
  className?: string
}) {
  const labels = mergeLabels(LEAD_SCORING_LABELS, custom)
  const [tab, setTab] = React.useState<"all" | "hot" | LeadStatus>("all")
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [converting, setConverting] = React.useState<Lead | null>(null)
  const scored = leads
    .map((lead) => ({ lead, ...scoreLead(lead, rules) }))
    .sort((a, b) => b.score - a.score)
  const shown = scored.filter(({ lead, score }) =>
    tab === "all"
      ? true
      : tab === "hot"
        ? score >= thresholds.sql
        : lead.status === tab
  )
  const allSelected =
    shown.length > 0 && shown.every((s) => selected.has(s.lead.id))
  const fieldName = (key: string) =>
    fields.find((f) => f.key === key)?.label ?? key
  const ids = [...selected]
  const tabList: ("all" | "hot" | LeadStatus)[] = [
    "all",
    "hot",
    "new",
    "open",
    "mql",
    "sql",
    "unqualified",
  ]

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const ruleText = (r: ScoreRule) =>
    r.kind === "behavioral"
      ? `${fieldName(r.field)} ${labels.countOperators[r.operator === "lte" ? "lte" : "gte"]} ${r.value}×`
      : `${fieldName(r.field)} ${labels.operators[r.operator]} ${r.value}`

  return (
    <section
      data-slot="lead-list"
      className={cn("flex flex-col gap-3", className)}
    >
      {tabs && (
        <UnderlineTabs value={tab} onValueChange={setTab}>
          <UnderlineTabsList aria-label={labels.leads}>
            {tabList.map((t) => (
              <UnderlineTabsTrigger
                key={t}
                value={t}
                count={
                  scored.filter(({ lead, score }) =>
                    t === "all"
                      ? true
                      : t === "hot"
                        ? score >= thresholds.sql
                        : lead.status === t
                  ).length
                }
              >
                {t === "all"
                  ? labels.all
                  : t === "hot"
                    ? labels.hot
                    : labels.statuses[t]}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
      )}
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/50 px-3 py-1.5 text-sm">
          <span className="font-medium">
            {fill(labels.selected, { count: selected.size })}
          </span>
          {onStatusChange && (
            <>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  onStatusChange(ids, "mql")
                  setSelected(new Set())
                }}
              >
                {labels.markMql}
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  onStatusChange(ids, "sql")
                  setSelected(new Set())
                }}
              >
                {labels.markSql}
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  onStatusChange(ids, "unqualified")
                  setSelected(new Set())
                }}
              >
                <BanIcon />
                {labels.disqualify}
              </Button>
            </>
          )}
          {onOwnerChange && (
            <OwnerPicker
              users={users}
              onChange={(owner) => {
                onOwnerChange(ids, owner)
                setSelected(new Set())
              }}
              labels={{ trigger: labels.assign, unassigned: labels.assign }}
            />
          )}
        </div>
      )}
      <div className="relative overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="w-10 px-3 py-2">
                <Checkbox
                  checked={allSelected}
                  aria-label={labels.selectAll}
                  onCheckedChange={(checked) =>
                    setSelected(
                      checked ? new Set(shown.map((s) => s.lead.id)) : new Set()
                    )
                  }
                />
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.lead}
              </th>
              <th
                scope="col"
                className="px-2 py-2 text-left font-medium"
                aria-sort="descending"
              >
                {labels.score}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.status}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.owner}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.source}
              </th>
              <th scope="col" className="px-2 py-2 text-left font-medium">
                {labels.lastActivity}
              </th>
              <th scope="col" className="w-10 px-2 py-2">
                <span className="sr-only">{labels.actionsColumn}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-3 py-8 text-center text-muted-foreground"
                >
                  {labels.empty}
                </td>
              </tr>
            )}
            {shown.map(({ lead, score, demographic, behavioral, hits }) => {
              const breakdown = (
                <div className="flex flex-col gap-2">
                  {(["demographic", "behavioral"] as const).map((kind) => {
                    const list = hits.filter((h) => h.kind === kind)
                    return (
                      <div key={kind}>
                        <p className="flex justify-between text-xs font-semibold">
                          {labels[kind]}
                          <span className="tabular-nums">
                            {fill(labels.points, {
                              points:
                                kind === "demographic"
                                  ? demographic
                                  : behavioral,
                            })}
                          </span>
                        </p>
                        {list.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            {labels.noRules}
                          </p>
                        ) : (
                          <ul className="mt-0.5 flex flex-col gap-0.5">
                            {list.map((r) => (
                              <li
                                key={r.id}
                                className="flex justify-between gap-2 text-xs"
                              >
                                <span className="truncate">{ruleText(r)}</span>
                                <span
                                  className={cn(
                                    "tabular-nums",
                                    r.points < 0
                                      ? "text-destructive"
                                      : "text-success"
                                  )}
                                >
                                  {r.points > 0 ? `+${r.points}` : r.points}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
              return (
                <tr
                  key={lead.id}
                  className={cn(selected.has(lead.id) && "bg-primary/5")}
                >
                  <td
                    className={cn(
                      "px-3",
                      density === "compact" ? "py-1" : "py-2"
                    )}
                  >
                    <Checkbox
                      checked={selected.has(lead.id)}
                      aria-label={fill(labels.select, { name: lead.name })}
                      onCheckedChange={() => toggle(lead.id)}
                    />
                  </td>
                  <th
                    scope="row"
                    className={cn(
                      "px-2 text-left font-normal",
                      density === "compact" ? "py-1" : "py-2"
                    )}
                  >
                    {onOpen ? (
                      <button
                        type="button"
                        className="font-medium hover:underline"
                        onClick={() => onOpen(lead.id)}
                      >
                        {lead.name}
                      </button>
                    ) : (
                      <span className="font-medium">{lead.name}</span>
                    )}
                    {density === "default" && (
                      <span className="block text-xs text-muted-foreground">
                        {[lead.title, lead.company].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </th>
                  <td className="px-2">
                    {explain === "popover" ? (
                      <Popover>
                        <PopoverTrigger
                          render={
                            <button
                              type="button"
                              aria-label={fill(labels.explain, {
                                name: lead.name,
                              })}
                              className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                            />
                          }
                        >
                          <ScoreBadge
                            score={score}
                            warm={thresholds.mql}
                            hot={thresholds.sql}
                            size={density === "compact" ? "sm" : "default"}
                          />
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-72">
                          <p className="text-sm font-semibold">
                            {fill(labels.explain, { name: lead.name })}
                          </p>
                          {breakdown}
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <div className="flex items-center gap-2">
                        <ScoreBadge
                          score={score}
                          warm={thresholds.mql}
                          hot={thresholds.sql}
                          size="sm"
                        />
                        <div
                          className="flex h-2 w-24 overflow-hidden rounded-full bg-muted"
                          title={`${labels.demographic} ${demographic} · ${labels.behavioral} ${behavioral}`}
                        >
                          <div
                            style={{
                              width: `${Math.max(0, demographic)}%`,
                              background: "var(--chart-1)",
                            }}
                          />
                          <div
                            style={{
                              width: `${Math.max(0, behavioral)}%`,
                              background: "var(--chart-2)",
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-2">
                    <span
                      className={cn(
                        "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
                        STATUS_TONES[lead.status]
                      )}
                    >
                      {labels.statuses[lead.status]}
                    </span>
                  </td>
                  <td className="px-2">
                    <OwnerPicker
                      users={users}
                      value={lead.ownerId}
                      onChange={
                        onOwnerChange
                          ? (u) => onOwnerChange([lead.id], u)
                          : undefined
                      }
                    />
                  </td>
                  <td className="px-2 text-muted-foreground">{lead.source}</td>
                  <td className="px-2 text-muted-foreground">
                    {lead.lastActivityAt
                      ? formatRelative(lead.lastActivityAt, now, locale)
                      : "—"}
                  </td>
                  <td className="px-2">
                    {(onStatusChange || onConvert) &&
                      lead.status !== "converted" && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label={fill(labels.actions, {
                                  name: lead.name,
                                })}
                              />
                            }
                          >
                            <MoreHorizontalIcon />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-44">
                            {onStatusChange && (
                              <>
                                <DropdownMenuItem
                                  onClick={() =>
                                    onStatusChange([lead.id], "mql")
                                  }
                                >
                                  {labels.markMql}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    onStatusChange([lead.id], "sql")
                                  }
                                >
                                  <CheckIcon />
                                  {labels.markSql}
                                </DropdownMenuItem>
                              </>
                            )}
                            {onConvert && (
                              <DropdownMenuItem
                                onClick={() => setConverting(lead)}
                              >
                                <ArrowRightLeftIcon />
                                {labels.convert}
                              </DropdownMenuItem>
                            )}
                            {onStatusChange && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() =>
                                    onStatusChange([lead.id], "unqualified")
                                  }
                                >
                                  <BanIcon />
                                  {labels.disqualify}
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {onConvert && (
        <Dialog
          open={!!converting}
          onOpenChange={(open) => !open && setConverting(null)}
        >
          <DialogContent className="sm:max-w-md">
            {converting && (
              <ConvertForm
                key={converting.id}
                lead={converting}
                pipelines={pipelines}
                currency={currency}
                labels={labels}
                onCancel={() => setConverting(null)}
                onConvert={(c) => {
                  onConvert(c)
                  setConverting(null)
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}

function ConvertForm({
  lead,
  pipelines,
  currency,
  labels,
  onCancel,
  onConvert,
}: {
  lead: Lead
  pipelines: CrmPipeline[]
  currency: string
  labels: LeadScoringLabels
  onCancel: () => void
  onConvert: (c: LeadConversion) => void
}) {
  const t = labels.convertDialog
  const [company, setCompany] = React.useState(!!lead.company)
  const [deal, setDeal] = React.useState(true)
  const [name, setName] = React.useState(
    `${lead.company ?? lead.name} – new deal`
  )
  const [amount, setAmount] = React.useState("10000")
  const [pipelineId, setPipelineId] = React.useState(pipelines[0]?.id ?? "")
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        onConvert({
          leadId: lead.id,
          createCompany: company,
          deal: deal
            ? { name, amount: Number(amount) || 0, pipelineId }
            : undefined,
        })
      }}
    >
      <DialogHeader>
        <DialogTitle>{fill(t.title, { name: lead.name })}</DialogTitle>
        <DialogDescription>{t.description}</DialogDescription>
      </DialogHeader>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked disabled />
        {t.contact}
      </label>
      {lead.company && (
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={company} onCheckedChange={setCompany} />
          {t.company} ({lead.company})
        </label>
      )}
      <label className="flex items-center gap-2 text-sm">
        <Checkbox checked={deal} onCheckedChange={setDeal} />
        {t.deal}
      </label>
      {deal && (
        <div className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            {t.dealName}
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            {t.amount} ({currency})
            <Input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          {pipelines.length > 0 && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              {t.pipeline}
              <NativeSelect
                value={pipelineId}
                onChange={(e) => setPipelineId(e.target.value)}
              >
                {pipelines.map((p) => (
                  <NativeSelectOption key={p.id} value={p.id}>
                    {p.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          )}
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button type="submit">
          <ArrowRightLeftIcon />
          {t.submit}
        </Button>
      </DialogFooter>
    </form>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Rules editor
 * ---------------------------------------------------------------------------------------------- */

let ruleSeq = 0
const nextRuleId = () => `rule-${Date.now().toString(36)}-${++ruleSeq}`

/**
 * The editor of the lead scoring rules (HubSpot score properties): a "fit" section of demographic
 * rules (property, operator, value, points) and an "engagement" section of behavioural rules
 * (event, at least / at most N times, points), the MQL and SQL thresholds, and a live preview of
 * how many leads land in each band when `leads` are given. Every edit goes to `onChange`.
 *
 * Variants: `layout` "stacked" or "columns" (fit and engagement side by side); `preview`.
 */
export function ScoreRulesEditor({
  rules,
  onChange,
  fields,
  thresholds,
  onThresholdsChange,
  leads,
  layout = "stacked",
  labels: custom,
  className,
}: {
  rules: ScoreRule[]
  onChange: (rules: ScoreRule[]) => void
  fields: ScoreField[]
  thresholds?: ScoreThresholds
  onThresholdsChange?: (t: ScoreThresholds) => void
  /** Shows the distribution of these leads under the current rules. */
  leads?: Lead[]
  layout?: "stacked" | "columns"
  labels?: Partial<LeadScoringLabels>
  className?: string
}) {
  const labels = mergeLabels(LEAD_SCORING_LABELS, custom)
  const r = labels.rules

  function update(id: string, patch: Partial<ScoreRule>) {
    onChange(
      rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule))
    )
  }
  function add(kind: ScoreRule["kind"]) {
    const field = fields.find((f) => f.kind === kind)
    onChange([
      ...rules,
      {
        id: nextRuleId(),
        kind,
        field: field?.key ?? "",
        operator: kind === "behavioral" ? "gte" : "is",
        value: kind === "behavioral" ? 1 : (field?.options?.[0] ?? ""),
        points: 5,
      },
    ])
  }

  const dist =
    leads && thresholds
      ? leads.reduce(
          (acc, l) => {
            const s = scoreLead(l, rules).score
            if (s >= thresholds.sql) acc.sql++
            else if (s >= thresholds.mql) acc.mql++
            else acc.cold++
            return acc
          },
          { cold: 0, mql: 0, sql: 0 }
        )
      : null

  return (
    <section
      data-slot="score-rules-editor"
      className={cn("flex flex-col gap-4", className)}
    >
      <header>
        <h2 className="text-base font-semibold">{r.title}</h2>
        <p className="text-sm text-muted-foreground">{r.description}</p>
      </header>
      <div
        className={cn("grid gap-4", layout === "columns" && "lg:grid-cols-2")}
      >
        {(["demographic", "behavioral"] as const).map((kind) => {
          const list = rules.filter((x) => x.kind === kind)
          const options = fields.filter((f) => f.kind === kind)
          const max = list
            .filter((x) => x.points > 0)
            .reduce((s, x) => s + x.points, 0)
          return (
            <fieldset
              key={kind}
              className="flex flex-col gap-2 rounded-xl border bg-card p-3"
            >
              <legend className="sr-only">{r[kind]}</legend>
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold">{r[kind]}</h3>
                  <p className="text-xs text-muted-foreground">
                    {
                      r[
                        kind === "demographic"
                          ? "demographicHint"
                          : "behavioralHint"
                      ]
                    }
                  </p>
                </div>
                <span className="rounded-full bg-muted px-2 text-xs tabular-nums">
                  {fill(r.max, { points: max })}
                </span>
              </div>
              <ul className="flex flex-col gap-1.5">
                {list.map((rule) => {
                  const field = fields.find((f) => f.key === rule.field)
                  return (
                    <li
                      key={rule.id}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      <NativeSelect
                        size="sm"
                        aria-label={r.field}
                        value={rule.field}
                        onChange={(e) =>
                          update(rule.id, { field: e.target.value })
                        }
                        className="min-w-36 flex-1"
                      >
                        {options.map((f) => (
                          <NativeSelectOption key={f.key} value={f.key}>
                            {f.label}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                      <NativeSelect
                        size="sm"
                        aria-label={r.operator}
                        value={rule.operator}
                        onChange={(e) =>
                          update(rule.id, {
                            operator: e.target.value as RuleOperator,
                          })
                        }
                      >
                        {kind === "behavioral"
                          ? (["gte", "lte"] as const).map((o) => (
                              <NativeSelectOption key={o} value={o}>
                                {labels.countOperators[o]}
                              </NativeSelectOption>
                            ))
                          : (field?.numeric
                              ? (["gte", "lte", "is"] as const)
                              : (["is", "is-not", "contains"] as const)
                            ).map((o) => (
                              <NativeSelectOption key={o} value={o}>
                                {labels.operators[o]}
                              </NativeSelectOption>
                            ))}
                      </NativeSelect>
                      {field?.options &&
                      kind === "demographic" &&
                      !field.numeric ? (
                        <NativeSelect
                          size="sm"
                          aria-label={r.value}
                          value={String(rule.value)}
                          onChange={(e) =>
                            update(rule.id, { value: e.target.value })
                          }
                        >
                          {field.options.map((o) => (
                            <NativeSelectOption key={o} value={o}>
                              {o}
                            </NativeSelectOption>
                          ))}
                        </NativeSelect>
                      ) : (
                        <Input
                          aria-label={kind === "behavioral" ? r.count : r.value}
                          type={
                            kind === "behavioral" || field?.numeric
                              ? "number"
                              : "text"
                          }
                          value={String(rule.value)}
                          onChange={(e) =>
                            update(rule.id, {
                              value:
                                kind === "behavioral" || field?.numeric
                                  ? Number(e.target.value)
                                  : e.target.value,
                            })
                          }
                          className="h-7 w-24"
                        />
                      )}
                      <Input
                        aria-label={r.points}
                        type="number"
                        value={rule.points}
                        onChange={(e) =>
                          update(rule.id, { points: Number(e.target.value) })
                        }
                        className={cn(
                          "h-7 w-20 text-right tabular-nums",
                          rule.points < 0 && "text-destructive"
                        )}
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={r.remove}
                        onClick={() =>
                          onChange(rules.filter((x) => x.id !== rule.id))
                        }
                      >
                        <Trash2Icon />
                      </Button>
                    </li>
                  )
                })}
              </ul>
              <Button
                variant="outline"
                size="sm"
                className="w-fit"
                onClick={() => add(kind)}
              >
                <PlusIcon />
                {r.add}
              </Button>
            </fieldset>
          )
        })}
      </div>
      {thresholds && onThresholdsChange && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border bg-card p-3">
          <h3 className="w-full text-sm font-semibold">{r.thresholds}</h3>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            {r.mql}
            <Input
              type="number"
              min={0}
              max={100}
              value={thresholds.mql}
              onChange={(e) =>
                onThresholdsChange({
                  ...thresholds,
                  mql: Number(e.target.value),
                })
              }
              className="h-7 w-20"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            {r.sql}
            <Input
              type="number"
              min={0}
              max={100}
              value={thresholds.sql}
              onChange={(e) =>
                onThresholdsChange({
                  ...thresholds,
                  sql: Number(e.target.value),
                })
              }
              className="h-7 w-20"
            />
          </label>
          {dist && (
            <div className="flex min-w-60 flex-1 flex-col gap-1">
              <div
                className="flex h-3 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${labels.statuses.new}: ${dist.cold}, MQL: ${dist.mql}, SQL: ${dist.sql}`}
              >
                {(["cold", "mql", "sql"] as const).map((k, i) => (
                  <div
                    key={k}
                    style={{
                      flexGrow: dist[k],
                      background: `var(--chart-${i + 3})`,
                    }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>
                  &lt; {thresholds.mql}: {fill(r.preview, { count: dist.cold })}
                </span>
                <span>MQL: {fill(r.preview, { count: dist.mql })}</span>
                <span>SQL: {fill(r.preview, { count: dist.sql })}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
