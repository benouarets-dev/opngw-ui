"use client"

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  FlagIcon,
  InboxIcon,
  type LucideIcon,
  MessageSquareIcon,
  SendIcon,
  ShieldAlertIcon,
  TicketIcon,
  TriangleAlertIcon,
  UserPlusIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"
import * as React from "react"

import {
  type AgentRef,
  AgentAvatar,
  AgentName,
  formatCost,
  formatDateTime,
  formatRelative,
} from "@/components/opngw/agent-avatar"
import { JsonViewer } from "@/components/opngw/json-viewer"
import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** What an agent asks a human to decide. */
export type ApprovalKind = "hire" | "budget" | "action" | "strategy"

/** Where a request stands. */
export type ApprovalStatus = "pending" | "approved" | "rejected"

/** One entry of a request's audit trail. */
export interface ApprovalEvent {
  id: string
  actor: AgentRef
  action: "requested" | "commented" | "approved" | "rejected" | "escalated"
  /** ISO time. */
  at: string
  comment?: string
}

/** A request for a human decision; amounts in `currency` units. */
export interface ApprovalRequest {
  id: string
  kind: ApprovalKind
  title: string
  status: ApprovalStatus
  /** The agent that asks. */
  requester: AgentRef
  /** ISO time of the request. */
  requestedAt: string
  /** Why the agent asks, in its words. */
  reason: string
  /** How much can go wrong. */
  risk?: "low" | "medium" | "high"
  /** A budget raise: the scope ("Beacon", "Marketing") and the limit before and after. */
  budget?: { scope: string; from: number; to: number; spent?: number }
  /** A hire: the new agent. */
  hire?: {
    name: string
    role: string
    model?: string
    reportsTo?: string
    budget?: number
  }
  /** The exact action or plan, shown as JSON (a risky action's arguments). */
  payload?: unknown
  /** The task the request belongs to. */
  task?: { key?: string; title: string; href?: string }
  /** ISO 4217, default USD. */
  currency?: string
  /** Oldest first. */
  trail: ApprovalEvent[]
}

/** The texts of the approval queue. */
export interface ApprovalQueueLabels {
  label: string
  pending: string
  decided: string
  all: string
  kinds: Record<ApprovalKind, string>
  statuses: Record<ApprovalStatus, string>
  risks: { low: string; medium: string; high: string }
  /** `{level}` is the risk's name. */
  risk: string
  requestedBy: string
  reason: string
  budgetChange: string
  /** `{spent}` of the current limit spent. */
  spent: string
  hire: string
  hireName: string
  hireRole: string
  hireModel: string
  hireReportsTo: string
  hireBudget: string
  payload: string
  task: string
  comment: string
  commentPlaceholder: string
  approve: string
  reject: string
  addComment: string
  trail: string
  actions: Record<ApprovalEvent["action"], string>
  back: string
  empty: string
  emptyPending: string
  select: string
  /** Announced after a decision: `{title}`, `{status}`. */
  decidedAnnouncement: string
}

export const APPROVAL_QUEUE_LABELS: ApprovalQueueLabels = {
  label: "Approval requests",
  pending: "Pending",
  decided: "Decided",
  all: "All",
  kinds: {
    hire: "Hire an agent",
    budget: "Raise a budget",
    action: "Risky action",
    strategy: "Strategy",
  },
  statuses: { pending: "Pending", approved: "Approved", rejected: "Rejected" },
  risks: { low: "Low", medium: "Medium", high: "High" },
  risk: "{level} risk",
  requestedBy: "Requested by",
  reason: "Reason",
  budgetChange: "Budget",
  spent: "{spent} spent so far",
  hire: "New agent",
  hireName: "Name",
  hireRole: "Role",
  hireModel: "Model",
  hireReportsTo: "Reports to",
  hireBudget: "Monthly budget",
  payload: "Action",
  task: "Task",
  comment: "Comment",
  commentPlaceholder: "Add a note for the agent and the audit trail…",
  approve: "Approve",
  reject: "Reject",
  addComment: "Comment",
  trail: "Audit trail",
  actions: {
    requested: "requested approval",
    commented: "commented",
    approved: "approved",
    rejected: "rejected",
    escalated: "escalated",
  },
  back: "All requests",
  empty: "No requests.",
  emptyPending: "Nothing waits for you. Agents ask here before they act.",
  select: "Select a request to see its details.",
  decidedAnnouncement: "{title}: {status}",
}

const KIND_ICON: Record<ApprovalKind, LucideIcon> = {
  hire: UserPlusIcon,
  budget: WalletIcon,
  action: ShieldAlertIcon,
  strategy: FlagIcon,
}

const STATUS: Record<ApprovalStatus, { tone: Tone; icon: LucideIcon }> = {
  pending: { tone: "warning", icon: ClockIcon },
  approved: { tone: "success", icon: CircleCheckIcon },
  rejected: { tone: "danger", icon: CircleXIcon },
}

const RISK_TONE: Record<NonNullable<ApprovalRequest["risk"]>, Tone> = {
  low: "neutral",
  medium: "warning",
  high: "danger",
}

const EVENT_ICON: Record<ApprovalEvent["action"], LucideIcon> = {
  requested: InboxIcon,
  commented: MessageSquareIcon,
  approved: CheckIcon,
  rejected: XIcon,
  escalated: TriangleAlertIcon,
}

/** A decision or comment on a request. */
export interface ApprovalDecision {
  id: string
  decision: "approved" | "rejected" | "comment"
  comment?: string
}

type Filter = "pending" | "decided" | "all"

/**
 * The human-in-the-loop inbox: agents ask before they hire, raise a budget, run a risky action
 * or change strategy. Tabs filter pending, decided and all requests; the list is a listbox
 * (arrow keys, Home, End). The selected request shows the requester, the reason, the budget
 * change, the new hire or the exact action as JSON, the decision buttons with a comment, and
 * the audit trail. Side by side on wide containers; on narrow ones the detail replaces the
 * list with a back button. Decisions update the queue at once and go to `onDecide`.
 */
export function ApprovalQueue({
  requests: initial,
  reviewer,
  onDecide,
  defaultFilter = "pending",
  defaultSelected,
  now,
  locale,
  timeZone,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  /** The requests, newest first; the queue keeps decisions made here in its own state. */
  requests: ApprovalRequest[]
  /** The human deciding; written into the audit trail. */
  reviewer: AgentRef
  /** Called with each approval, rejection or comment (e.g. a Server Action). */
  onDecide?: (decision: ApprovalDecision) => void
  defaultFilter?: Filter
  /** The id of the request open at first; the first one of the filter otherwise. */
  defaultSelected?: string
  /** ISO "now" for relative times; fix it so server and browser agree. */
  now: string
  /** For money and times; default "en-US". */
  locale?: string
  /** For times; default UTC. */
  timeZone?: string
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  labels?: Partial<ApprovalQueueLabels>
  className?: string
}) {
  const labels = { ...APPROVAL_QUEUE_LABELS, ...custom }
  const [requests, setRequests] = React.useState(initial)
  const [filter, setFilter] = React.useState<Filter>(defaultFilter)
  const [selected, setSelected] = React.useState<string | undefined>(
    defaultSelected
  )
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const [clock, setClock] = React.useState(0)

  const visible = (f: Filter) =>
    requests.filter((r) =>
      f === "all"
        ? true
        : f === "pending"
          ? r.status === "pending"
          : r.status !== "pending"
    )
  const shown = visible(filter)
  const current =
    shown.find((r) => r.id === selected) ?? (detailOpen ? undefined : shown[0])

  function decide(
    id: string,
    decision: ApprovalDecision["decision"],
    comment?: string
  ) {
    const request = requests.find((r) => r.id === id)
    if (!request) return
    // Each decision gets a fresh, deterministic id and a time after the last trail entry.
    const lastAt = request.trail.at(-1)?.at ?? now
    const at = new Date(
      Math.max(new Date(lastAt).getTime(), new Date(now).getTime()) + 60_000
    ).toISOString()
    const events: ApprovalEvent[] = []
    if (comment && decision !== "comment") {
      events.push({
        id: `${id}-c${clock}`,
        actor: reviewer,
        action: "commented",
        at,
        comment,
      })
    }
    events.push({
      id: `${id}-d${clock}`,
      actor: reviewer,
      action: decision === "comment" ? "commented" : decision,
      at,
      comment: decision === "comment" ? comment : undefined,
    })
    setClock((c) => c + 1)
    setRequests((all) =>
      all.map((r) =>
        r.id === id
          ? {
              ...r,
              status: decision === "comment" ? r.status : decision,
              trail: [...r.trail, ...events],
            }
          : r
      )
    )
    if (decision !== "comment") {
      setAnnouncement(
        labels.decidedAnnouncement
          .replace("{title}", request.title)
          .replace("{status}", labels.statuses[decision])
      )
    }
    onDecide?.({ id, decision, comment })
  }

  const list = (f: Filter) => {
    const items = visible(f)
    if (items.length === 0) {
      return (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          {f === "pending" ? labels.emptyPending : labels.empty}
        </p>
      )
    }
    const active = items.find((r) => r.id === current?.id) ?? items[0]!
    return (
      <ul
        role="listbox"
        aria-label={labels.label}
        className="flex flex-col gap-1 p-1"
        onKeyDown={(event) => {
          const at = items.findIndex((r) => r.id === active.id)
          const to =
            event.key === "ArrowDown"
              ? Math.min(at + 1, items.length - 1)
              : event.key === "ArrowUp"
                ? Math.max(at - 1, 0)
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? items.length - 1
                    : -1
          if (to < 0) {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              setDetailOpen(true)
            }
            return
          }
          event.preventDefault()
          setSelected(items[to]!.id)
          const option =
            event.currentTarget.querySelectorAll<HTMLElement>("[role=option]")[
              to
            ]
          option?.focus()
        }}
      >
        {items.map((r) => {
          const Icon = KIND_ICON[r.kind]
          const { tone, icon: StatusIcon } = STATUS[r.status]
          const isActive = r.id === active.id
          return (
            <li
              key={r.id}
              role="option"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                setSelected(r.id)
                setDetailOpen(true)
              }}
              className={cn(
                "flex min-w-0 cursor-pointer gap-3 rounded-lg border border-transparent px-3 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50",
                isActive && "border-border bg-muted/60"
              )}
            >
              <AgentAvatar agent={r.requester} size="sm" className="mt-0.5" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="truncate text-sm font-medium">{r.title}</p>
                <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon aria-hidden className="size-3.5 shrink-0" />
                  <span className="truncate">{labels.kinds[r.kind]}</span>
                  <span aria-hidden>·</span>
                  <span className="shrink-0">{r.requester.name}</span>
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1",
                    TONE_TEXT[tone]
                  )}
                >
                  <StatusIcon aria-hidden className="size-3.5" />
                  <span className="sr-only @sm:not-sr-only">
                    {labels.statuses[r.status]}
                  </span>
                </span>
                <time
                  dateTime={r.requestedAt}
                  className="text-muted-foreground tabular-nums"
                >
                  {formatRelative(r.requestedAt, now, locale)}
                </time>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  const pendingCount = requests.filter((r) => r.status === "pending").length

  return (
    <section
      data-slot="approval-queue"
      aria-label={labels.label}
      className={cn(
        "@container min-w-0 overflow-hidden rounded-xl border bg-card",
        className
      )}
    >
      <div className="grid min-h-0 @3xl:grid-cols-[minmax(18rem,24rem)_1fr]">
        <div
          className={cn(
            "flex min-w-0 flex-col @3xl:border-r",
            detailOpen && "hidden @3xl:flex"
          )}
        >
          <UnderlineTabs
            value={filter}
            onValueChange={(v) => {
              setFilter(v as Filter)
              setSelected(undefined)
            }}
            className="gap-0"
          >
            <UnderlineTabsList className="px-2 pt-1">
              <UnderlineTabsTrigger value="pending" count={pendingCount}>
                {labels.pending}
              </UnderlineTabsTrigger>
              <UnderlineTabsTrigger value="decided">
                {labels.decided}
              </UnderlineTabsTrigger>
              <UnderlineTabsTrigger value="all" count={requests.length}>
                {labels.all}
              </UnderlineTabsTrigger>
            </UnderlineTabsList>
            {(["pending", "decided", "all"] as const).map((f) => (
              <UnderlineTabsContent key={f} value={f}>
                {list(f)}
              </UnderlineTabsContent>
            ))}
          </UnderlineTabs>
        </div>
        <div
          className={cn(
            "min-w-0 flex-col",
            detailOpen ? "flex" : "hidden @3xl:flex"
          )}
        >
          <div className="border-b px-2 py-1.5 @3xl:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDetailOpen(false)}
            >
              <ArrowLeftIcon />
              {labels.back}
            </Button>
          </div>
          {current ? (
            <Detail
              key={current.id}
              request={current}
              labels={labels}
              now={now}
              locale={locale}
              timeZone={timeZone}
              linkAs={LinkAs}
              onDecide={(decision, comment) =>
                decide(current.id, decision, comment)
              }
            />
          ) : (
            <p className="px-6 py-12 text-center text-sm text-muted-foreground">
              {labels.select}
            </p>
          )}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

function Detail({
  request: r,
  labels,
  now,
  locale,
  timeZone,
  linkAs: LinkAs,
  onDecide,
}: {
  request: ApprovalRequest
  labels: ApprovalQueueLabels
  now: string
  locale?: string
  timeZone?: string
  linkAs: React.ElementType
  onDecide: (decision: ApprovalDecision["decision"], comment?: string) => void
}) {
  const [comment, setComment] = React.useState("")
  const commentId = React.useId()
  const Icon = KIND_ICON[r.kind]
  const { tone, icon: StatusIcon } = STATUS[r.status]
  const money = (n: number) => formatCost(n, r.currency, locale)
  const submit = (decision: ApprovalDecision["decision"]) => {
    onDecide(decision, comment.trim() || undefined)
    setComment("")
  }
  return (
    <article className="flex min-w-0 flex-col gap-5 p-4 @lg:p-6">
      <header className="flex min-w-0 flex-col gap-2">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon aria-hidden className="size-3.5" />
          {labels.kinds[r.kind]}
        </p>
        <h2 className="text-lg font-semibold break-words">{r.title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5 font-normal">
            <StatusIcon aria-hidden className={TONE_TEXT[tone]} />
            {labels.statuses[r.status]}
          </Badge>
          {r.risk && (
            <Badge variant="outline" className="gap-1.5 font-normal">
              <TriangleAlertIcon
                aria-hidden
                className={TONE_TEXT[RISK_TONE[r.risk]]}
              />
              {labels.risk.replace("{level}", labels.risks[r.risk])}
            </Badge>
          )}
        </div>
      </header>
      <dl className="grid min-w-0 gap-4 text-sm @md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="text-xs text-muted-foreground">
            {labels.requestedBy}
          </dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-2">
            <AgentName agent={r.requester} linkAs={LinkAs} />
            <time
              dateTime={r.requestedAt}
              title={formatDateTime(r.requestedAt, locale, timeZone)}
              className="text-xs text-muted-foreground tabular-nums"
            >
              {formatRelative(r.requestedAt, now, locale)}
            </time>
          </dd>
        </div>
        {r.task && (
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs text-muted-foreground">{labels.task}</dt>
            <dd className="flex min-w-0 items-center gap-1.5">
              <TicketIcon
                aria-hidden
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              {r.task.key && (
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {r.task.key}
                </span>
              )}
              {r.task.href ? (
                <LinkAs
                  href={r.task.href}
                  className="truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {r.task.title}
                </LinkAs>
              ) : (
                <span className="truncate">{r.task.title}</span>
              )}
            </dd>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1 @md:col-span-2">
          <dt className="text-xs text-muted-foreground">{labels.reason}</dt>
          <dd className="break-words whitespace-pre-wrap">{r.reason}</dd>
        </div>
      </dl>
      {r.budget && (
        <section className="flex flex-col gap-2 rounded-lg border p-3">
          <h3 className="text-xs font-medium text-muted-foreground">
            {labels.budgetChange} · {r.budget.scope}
          </h3>
          <p className="flex flex-wrap items-center gap-2 text-lg font-semibold tabular-nums">
            <span className="text-muted-foreground line-through decoration-1">
              {money(r.budget.from)}
            </span>
            <ArrowRightIcon
              aria-hidden
              className="size-4 text-muted-foreground"
            />
            <span>{money(r.budget.to)}</span>
            <span className="text-sm font-normal text-muted-foreground">
              (+{money(r.budget.to - r.budget.from)})
            </span>
          </p>
          {r.budget.spent !== undefined && (
            <>
              <div
                role="meter"
                aria-label={labels.spent.replace(
                  "{spent}",
                  money(r.budget.spent)
                )}
                aria-valuemin={0}
                aria-valuemax={r.budget.to}
                aria-valuenow={Math.min(r.budget.spent, r.budget.to)}
                className="relative h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    "h-full rounded-full",
                    r.budget.spent >= r.budget.from
                      ? "bg-destructive"
                      : "bg-primary"
                  )}
                  style={{
                    width: `${Math.min(r.budget.spent / r.budget.to, 1) * 100}%`,
                  }}
                />
                <span
                  aria-hidden
                  className="absolute inset-y-0 w-px bg-foreground/60"
                  style={{ left: `${(r.budget.from / r.budget.to) * 100}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {labels.spent.replace("{spent}", money(r.budget.spent))}
              </p>
            </>
          )}
        </section>
      )}
      {r.hire && (
        <section className="flex flex-col gap-2 rounded-lg border p-3">
          <h3 className="text-xs font-medium text-muted-foreground">
            {labels.hire}
          </h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted-foreground">{labels.hireName}</dt>
            <dd className="min-w-0 truncate font-medium">{r.hire.name}</dd>
            <dt className="text-muted-foreground">{labels.hireRole}</dt>
            <dd className="min-w-0 truncate">{r.hire.role}</dd>
            {r.hire.model && (
              <>
                <dt className="text-muted-foreground">{labels.hireModel}</dt>
                <dd className="min-w-0 truncate font-mono text-xs leading-5">
                  {r.hire.model}
                </dd>
              </>
            )}
            {r.hire.reportsTo && (
              <>
                <dt className="text-muted-foreground">
                  {labels.hireReportsTo}
                </dt>
                <dd className="min-w-0 truncate">{r.hire.reportsTo}</dd>
              </>
            )}
            {r.hire.budget !== undefined && (
              <>
                <dt className="text-muted-foreground">{labels.hireBudget}</dt>
                <dd className="tabular-nums">{money(r.hire.budget)}</dd>
              </>
            )}
          </dl>
        </section>
      )}
      {r.payload !== undefined && (
        <section className="flex min-w-0 flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">
            {labels.payload}
          </h3>
          <JsonViewer value={r.payload} label={labels.payload} />
        </section>
      )}
      <section className="flex flex-col gap-2">
        <label
          htmlFor={commentId}
          className="text-xs font-medium text-muted-foreground"
        >
          {labels.comment}
        </label>
        <Textarea
          id={commentId}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={labels.commentPlaceholder}
          rows={2}
        />
        <div className="flex flex-wrap gap-2">
          {r.status === "pending" && (
            <>
              <Button size="sm" onClick={() => submit("approved")}>
                <CheckIcon />
                {labels.approve}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => submit("rejected")}
              >
                <XIcon />
                {labels.reject}
              </Button>
            </>
          )}
          <Button
            size="sm"
            variant="ghost"
            disabled={!comment.trim()}
            onClick={() => submit("comment")}
            className={cn(r.status === "pending" && "@md:ml-auto")}
          >
            <SendIcon />
            {labels.addComment}
          </Button>
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {labels.trail}
        </h3>
        <ol className="relative flex flex-col gap-3 before:absolute before:top-2 before:bottom-2 before:left-3 before:w-px before:bg-border">
          {r.trail.map((e) => {
            const EventIcon = EVENT_ICON[e.action]
            return (
              <li key={e.id} className="relative flex gap-3">
                <span
                  className={cn(
                    "z-10 flex size-6 shrink-0 items-center justify-center rounded-full bg-muted ring-4 ring-card",
                    e.action === "approved" && "text-success",
                    e.action === "rejected" && "text-destructive",
                    e.action === "escalated" && "text-warning"
                  )}
                >
                  <EventIcon aria-hidden className="size-3.5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
                  <p className="text-sm break-words">
                    <span className="font-medium">{e.actor.name}</span>{" "}
                    <span className="text-muted-foreground">
                      {labels.actions[e.action]}
                    </span>
                    <time
                      dateTime={e.at}
                      className="ml-2 text-xs text-muted-foreground tabular-nums"
                    >
                      {formatDateTime(e.at, locale, timeZone)}
                    </time>
                  </p>
                  {e.comment && (
                    <p className="rounded-lg border bg-muted/30 px-3 py-2 text-sm break-words">
                      {e.comment}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </article>
  )
}
