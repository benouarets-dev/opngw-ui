"use client"

import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  FileTextIcon,
  LightbulbIcon,
  PaperclipIcon,
  PlusIcon,
  SearchIcon,
} from "lucide-react"
import * as React from "react"

import type { Action } from "@/components/opngw/action-form"
import { formatDate } from "@/components/opngw/commerce-format"
import { CsatSurvey, type SurveyAnswer } from "@/components/opngw/csat-nps"
import {
  type HelpArticle,
  searchArticles,
} from "@/components/opngw/knowledge-base"
import {
  TICKET_STATUS_LABELS,
  TicketStatusBadge,
  type TicketPriority,
  type TicketStatus,
} from "@/components/opngw/ticket-badges"
import { TicketComposer } from "@/components/opngw/ticket-composer"
import {
  type ThreadEntry,
  TicketThread,
} from "@/components/opngw/ticket-thread"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** A ticket as its requester sees it. */
export interface PortalTicket {
  id: string
  number: string
  subject: string
  status: TicketStatus
  /** ISO date-time. */
  createdAt: string
  updatedAt: string
  /** The team answered and waits for the requester. */
  awaitingYou?: boolean
  category?: string
  priority?: TicketPriority
  assignee?: string
  /** New replies since the requester last looked. */
  unread?: boolean
}

/** What the new-request form submits. */
export interface PortalRequest {
  category: string
  subject: string
  description: string
  priority: TicketPriority
  cc: string[]
  files: File[]
}

/** The texts of the customer portal. */
export interface CustomerPortalLabels {
  myTickets: string
  newRequest: string
  search: string
  filters: Record<"open" | "awaiting" | "solved" | "all", string>
  awaitingYou: string
  updated: string
  created: string
  empty: string
  back: string
  category: string
  categoryLabel: string
  subject: string
  subjectHint: string
  description: string
  descriptionHint: string
  priority: string
  priorities: Record<TicketPriority, string>
  cc: string
  ccHint: string
  attachments: string
  submit: string
  suggested: string
  suggestedHint: string
  submitted: (number: string) => string
  submittedHint: string
  viewTicket: string
  details: string
  status: string
  assignee: string
  unassigned: string
  markSolved: string
  solvedNotice: string
  rate: string
  statuses: Record<TicketStatus, string>
}

export const CUSTOMER_PORTAL_LABELS: CustomerPortalLabels = {
  myTickets: "My requests",
  newRequest: "New request",
  search: "Search your requests…",
  filters: {
    open: "Open",
    awaiting: "Awaiting your reply",
    solved: "Solved",
    all: "All",
  },
  awaitingYou: "Awaiting your reply",
  updated: "Updated",
  created: "Created",
  empty: "No requests here.",
  back: "All requests",
  category: "What do you need help with?",
  categoryLabel: "Category",
  subject: "Subject",
  subjectHint: "A short summary, e.g. “Invoice shows the wrong address”.",
  description: "Description",
  descriptionHint: "What happened, what you expected, and steps to reproduce.",
  priority: "How urgent is it?",
  priorities: {
    low: "Low — a question",
    normal: "Normal — something isn't working",
    high: "High — blocks my work",
    urgent: "Urgent — production is down",
  },
  cc: "CC",
  ccHint: "Comma-separated email addresses that get updates too.",
  attachments: "Attachments",
  submit: "Submit request",
  suggested: "These articles might answer your question",
  suggestedHint: "Found it? You don't need to submit the request.",
  submitted: (n) => `Request ${n} submitted`,
  submittedHint: "We've sent you a confirmation email and will reply soon.",
  viewTicket: "View request",
  details: "Details",
  status: "Status",
  assignee: "Agent",
  unassigned: "Not assigned yet",
  markSolved: "Mark as solved",
  solvedNotice: "This request is solved. Reply to reopen it.",
  rate: "How did we do?",
  statuses: TICKET_STATUS_LABELS,
}

type Filter = keyof CustomerPortalLabels["filters"]

/**
 * The requester's list of their tickets: filter tabs (open, awaiting your reply, solved, all)
 * with counts, a search, and rows with subject, number, status, "awaiting your reply" and the
 * last update. `onSelect` or each row's `href` opens one; `onNew` shows "New request".
 */
export function PortalTicketList({
  tickets,
  onSelect,
  hrefFor,
  onNew,
  defaultFilter = "open",
  locale = "en-US",
  labels: custom,
  className,
}: {
  tickets: PortalTicket[]
  onSelect?: (id: string) => void
  hrefFor?: (ticket: PortalTicket) => string
  onNew?: () => void
  defaultFilter?: Filter
  locale?: string
  labels?: Partial<CustomerPortalLabels>
  className?: string
}) {
  const labels = { ...CUSTOMER_PORTAL_LABELS, ...custom }
  const [filter, setFilter] = React.useState<Filter>(defaultFilter)
  const [query, setQuery] = React.useState("")
  const match: Record<Filter, (t: PortalTicket) => boolean> = {
    open: (t) => t.status === "open" || t.status === "pending",
    awaiting: (t) =>
      !!t.awaitingYou && t.status !== "solved" && t.status !== "closed",
    solved: (t) => t.status === "solved" || t.status === "closed",
    all: () => true,
  }
  const list = tickets
    .filter(match[filter])
    .filter((t) =>
      `${t.subject} ${t.number}`.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return (
    <section
      data-slot="portal-ticket-list"
      className={cn("flex flex-col gap-4", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{labels.myTickets}</h2>
        {onNew && (
          <Button onClick={onNew}>
            <PlusIcon /> {labels.newRequest}
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <UnderlineTabs
          value={filter}
          onValueChange={setFilter}
          className="min-w-0 sm:flex-1"
        >
          <UnderlineTabsList aria-label={labels.myTickets}>
            {(Object.keys(labels.filters) as Filter[]).map((f) => (
              <UnderlineTabsTrigger
                key={f}
                value={f}
                count={tickets.filter(match[f]).length}
              >
                {labels.filters[f]}
              </UnderlineTabsTrigger>
            ))}
          </UnderlineTabsList>
        </UnderlineTabs>
        <div className="relative sm:w-64">
          <SearchIcon
            aria-hidden
            className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label={labels.search}
            placeholder={labels.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          {labels.empty}
        </p>
      ) : (
        <ul className="flex flex-col divide-y rounded-xl border">
          {list.map((t) => {
            const inner = (
              <>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span
                    className={cn(
                      "truncate",
                      t.unread ? "font-semibold" : "font-medium"
                    )}
                  >
                    {t.unread && (
                      <span
                        aria-hidden
                        className="mr-1.5 inline-block size-2 rounded-full bg-primary"
                      />
                    )}
                    {t.subject}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t.number}
                    {t.category && ` · ${t.category}`} · {labels.updated}{" "}
                    {formatDate(t.updatedAt, locale)}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <TicketStatusBadge
                    status={t.status}
                    labels={labels.statuses}
                  />
                  {t.awaitingYou &&
                    t.status !== "solved" &&
                    t.status !== "closed" && (
                      <span className="text-xs font-medium text-warning">
                        {labels.awaitingYou}
                      </span>
                    )}
                </span>
              </>
            )
            const cls =
              "flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
            return (
              <li key={t.id}>
                {hrefFor ? (
                  <a href={hrefFor(t)} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSelect?.(t.id)}
                    className={cls}
                  >
                    {inner}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

/**
 * The requester's "Submit a request" form: category, subject (suggesting help centre articles
 * while typing — ticket deflection), description, urgency, CC addresses and attachments; then a
 * confirmation with the new number. `onSubmit` resolves to the ticket number.
 */
export function PortalNewRequest({
  categories,
  articles = [],
  onSubmit,
  onViewTicket,
  onCancel,
  labels: custom,
  className,
}: {
  categories: string[]
  /** Help centre articles to suggest while typing the subject. */
  articles?: HelpArticle[]
  onSubmit: (request: PortalRequest) => string | Promise<string>
  onViewTicket?: (number: string) => void
  onCancel?: () => void
  labels?: Partial<CustomerPortalLabels>
  className?: string
}) {
  const labels = { ...CUSTOMER_PORTAL_LABELS, ...custom }
  const id = React.useId()
  const [subject, setSubject] = React.useState("")
  const [files, setFiles] = React.useState<File[]>([])
  const [pending, setPending] = React.useState(false)
  const [number, setNumber] = React.useState<string>()
  const suggested =
    subject.trim().length >= 3
      ? searchArticles(articles, subject, 3, { match: "any" })
      : []
  if (number)
    return (
      <div
        role="status"
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border p-8 text-center",
          className
        )}
      >
        <CheckCircle2Icon aria-hidden className="size-10 text-success" />
        <p className="text-lg font-semibold">{labels.submitted(number)}</p>
        <p className="text-sm text-muted-foreground">{labels.submittedHint}</p>
        {onViewTicket && (
          <Button variant="outline" onClick={() => onViewTicket(number)}>
            {labels.viewTicket}
          </Button>
        )}
      </div>
    )
  return (
    <form
      data-slot="portal-new-request"
      className={cn("flex flex-col gap-5", className)}
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        setPending(true)
        const n = await onSubmit({
          category: String(data.get("category")),
          subject: String(data.get("subject")),
          description: String(data.get("description")),
          priority: String(data.get("priority")) as TicketPriority,
          cc: String(data.get("cc") ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          files,
        })
        setPending(false)
        setNumber(n)
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-cat`}>{labels.category}</Label>
        <NativeSelect
          id={`${id}-cat`}
          name="category"
          className="w-full sm:w-80"
        >
          {categories.map((c) => (
            <NativeSelectOption key={c} value={c}>
              {c}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-sub`}>{labels.subject}</Label>
        <Input
          id={`${id}-sub`}
          name="subject"
          required
          maxLength={150}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-describedby={`${id}-sub-hint`}
        />
        <p id={`${id}-sub-hint`} className="text-xs text-muted-foreground">
          {labels.subjectHint}
        </p>
      </div>
      {suggested.length > 0 && (
        <aside
          aria-live="polite"
          className="flex flex-col gap-2 rounded-xl border border-info/30 bg-info/5 p-4"
        >
          <p className="flex items-center gap-2 text-sm font-medium">
            <LightbulbIcon aria-hidden className="size-4 text-info" />
            {labels.suggested}
          </p>
          <ul className="flex flex-col gap-1">
            {suggested.map((a) => (
              <li key={a.id}>
                <a
                  href={a.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <FileTextIcon aria-hidden className="size-3.5" />
                  {a.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            {labels.suggestedHint}
          </p>
        </aside>
      )}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-desc`}>{labels.description}</Label>
        <Textarea
          id={`${id}-desc`}
          name="description"
          required
          rows={6}
          aria-describedby={`${id}-desc-hint`}
        />
        <p id={`${id}-desc-hint`} className="text-xs text-muted-foreground">
          {labels.descriptionHint}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-pri`}>{labels.priority}</Label>
          <NativeSelect
            id={`${id}-pri`}
            name="priority"
            defaultValue="normal"
            className="w-full"
          >
            {(Object.keys(labels.priorities) as TicketPriority[]).map((p) => (
              <NativeSelectOption key={p} value={p}>
                {labels.priorities[p]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-cc`}>{labels.cc}</Label>
          <Input id={`${id}-cc`} name="cc" aria-describedby={`${id}-cc-hint`} />
          <p id={`${id}-cc-hint`} className="text-xs text-muted-foreground">
            {labels.ccHint}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">{labels.attachments}</span>
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground hover:bg-muted/40 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50">
          <PaperclipIcon aria-hidden className="size-4" />
          {files.length
            ? files.map((f) => f.name).join(", ")
            : labels.attachments}
          <input
            type="file"
            multiple
            className="sr-only"
            onChange={(e) => setFiles([...(e.currentTarget.files ?? [])])}
          />
        </label>
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {labels.back}
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {labels.submit}
        </Button>
      </div>
    </form>
  )
}

/**
 * One request as its requester sees it: subject, number and status, the public conversation
 * (internal notes are dropped), a reply box (no note tab), the details on the side, "Mark as
 * solved", and once solved a CSAT survey.
 */
export function PortalTicketDetail({
  ticket,
  entries,
  onReply,
  onSolve,
  onRate,
  onBack,
  locale = "en-US",
  labels: custom,
  className,
}: {
  ticket: PortalTicket
  entries: ThreadEntry[]
  onReply: Action
  onSolve?: () => void
  onRate?: (answer: SurveyAnswer) => void
  onBack?: () => void
  locale?: string
  labels?: Partial<CustomerPortalLabels>
  className?: string
}) {
  const labels = { ...CUSTOMER_PORTAL_LABELS, ...custom }
  const solved = ticket.status === "solved" || ticket.status === "closed"
  return (
    <div
      data-slot="portal-ticket-detail"
      className={cn("flex flex-col gap-4", className)}
    >
      {onBack && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={onBack}
        >
          <ArrowLeftIcon /> {labels.back}
        </Button>
      )}
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {ticket.subject}
          </h1>
          <p className="text-sm text-muted-foreground">
            {ticket.number} · {labels.created}{" "}
            {formatDate(ticket.createdAt, locale)}
          </p>
        </div>
        <TicketStatusBadge status={ticket.status} labels={labels.statuses} />
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <TicketThread entries={entries.filter((e) => e.kind !== "note")} />
          {solved && (
            <>
              <p className="rounded-lg bg-success/10 px-3 py-2 text-sm text-success">
                {labels.solvedNotice}
              </p>
              {onRate && (
                <CsatSurvey
                  variant="stars"
                  question={labels.rate}
                  onSubmit={onRate}
                />
              )}
            </>
          )}
          <TicketComposer send={onReply} canNote={false} />
        </div>
        <aside className="flex h-fit flex-col gap-3 rounded-xl border p-4 text-sm">
          <h2 className="font-semibold">{labels.details}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
            <dt className="text-muted-foreground">{labels.status}</dt>
            <dd>{labels.statuses[ticket.status]}</dd>
            {ticket.category && (
              <>
                <dt className="text-muted-foreground">
                  {labels.categoryLabel}
                </dt>
                <dd>{ticket.category}</dd>
              </>
            )}
            <dt className="text-muted-foreground">{labels.assignee}</dt>
            <dd>{ticket.assignee ?? labels.unassigned}</dd>
            <dt className="text-muted-foreground">{labels.updated}</dt>
            <dd>{formatDate(ticket.updatedAt, locale)}</dd>
          </dl>
          {!solved && onSolve && (
            <Button variant="outline" size="sm" onClick={onSolve}>
              <CheckCircle2Icon /> {labels.markSolved}
            </Button>
          )}
        </aside>
      </div>
    </div>
  )
}
