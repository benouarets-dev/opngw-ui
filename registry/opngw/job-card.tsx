"use client"

import {
  CalendarIcon,
  CheckIcon,
  ChevronsUpIcon,
  ChevronUpIcon,
  EqualIcon,
  ChevronDownIcon,
  MapPinIcon,
} from "lucide-react"
import * as React from "react"

import {
  fill,
  formatAddress,
  formatDay,
  type Job,
  JOB_PRIORITY_LABELS,
  JOB_STATUS_LABELS,
  JOB_STATUSES,
  type JobPriority,
  type JobStatus,
  money,
  PRIORITY_TONES,
  type Resource,
  STATUS_TONES,
  TRADE_LABELS,
  tradeColor,
} from "@/components/opngw/trades"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { cn } from "@/lib/utils"

export type {
  Job,
  JobPriority,
  JobStatus,
  Resource,
} from "@/components/opngw/trades"

/** The texts of the job card. */
export interface JobCardLabels {
  status: Record<JobStatus, string>
  priority: Record<JobPriority, string>
  trades: Record<string, string>
  /** `{name}` of the job, for the open button. */
  open: string
  unassigned: string
  budget: string
  /** `{actual}` of `{budget}`. */
  budgetValue: string
  overBudget: string
  hours: string
  /** Shown before the due date. */
  due: string
  pipeline: string
}

export const JOB_CARD_LABELS: JobCardLabels = {
  status: JOB_STATUS_LABELS,
  priority: JOB_PRIORITY_LABELS,
  trades: TRADE_LABELS,
  open: "Open job {name}",
  unassigned: "Unassigned",
  budget: "Budget",
  budgetValue: "{actual} of {budget}",
  overBudget: "Over budget",
  hours: "{actual} of {planned} h",
  due: "Due",
  pipeline: "Job status",
}

const PRIORITY_ICONS: Record<JobPriority, React.ElementType> = {
  low: ChevronDownIcon,
  normal: EqualIcon,
  high: ChevronUpIcon,
  urgent: ChevronsUpIcon,
}

/** Merges partial labels with the defaults, one level deep. */
export function jobCardLabels(custom?: Partial<JobCardLabels>): JobCardLabels {
  return {
    ...JOB_CARD_LABELS,
    ...custom,
    status: { ...JOB_CARD_LABELS.status, ...custom?.status },
    priority: { ...JOB_CARD_LABELS.priority, ...custom?.priority },
    trades: { ...JOB_CARD_LABELS.trades, ...custom?.trades },
  }
}

/** The status of a job as a pill in its token tone. */
export function JobStatusBadge({
  status,
  labels = JOB_STATUS_LABELS,
  className,
}: {
  status: JobStatus
  labels?: Record<JobStatus, string>
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap",
        STATUS_TONES[status],
        className
      )}
    >
      {labels[status]}
    </span>
  )
}

/** The priority of a job as an icon with its name for screen readers (and as text when `showLabel`). */
export function JobPriorityIcon({
  priority,
  labels = JOB_PRIORITY_LABELS,
  showLabel,
  className,
}: {
  priority: JobPriority
  labels?: Record<JobPriority, string>
  showLabel?: boolean
  className?: string
}) {
  const Icon = PRIORITY_ICONS[priority]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs",
        PRIORITY_TONES[priority],
        className
      )}
      title={labels[priority]}
    >
      <Icon className="size-3.5" aria-hidden />
      <span className={showLabel ? undefined : "sr-only"}>
        {labels[priority]}
      </span>
    </span>
  )
}

/** A trade as a small dot in its chart colour plus its name. */
export function TradeTag({
  trade,
  labels = TRADE_LABELS,
  className,
}: {
  trade: string
  labels?: Record<string, string>
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
        className
      )}
    >
      <span
        className="size-2 rounded-full"
        style={{ background: tradeColor(trade) }}
        aria-hidden
      />
      {labels[trade] ?? trade}
    </span>
  )
}

/** Overlapping avatars of the assigned resources. */
export function AssigneeStack({
  ids,
  resources,
  max = 3,
  emptyLabel = "Unassigned",
  className,
}: {
  ids: string[]
  resources: Resource[]
  max?: number
  emptyLabel?: string
  className?: string
}) {
  const people = ids
    .map((id) => resources.find((r) => r.id === id))
    .filter((r): r is Resource => !!r)
  if (!people.length)
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>
        {emptyLabel}
      </span>
    )
  return (
    <span
      className={cn("flex -space-x-1.5", className)}
      aria-label={people.map((p) => p.name).join(", ")}
      role="img"
    >
      {people.slice(0, max).map((p) => (
        <UserAvatar
          key={p.id}
          name={p.name}
          email={p.email ?? p.id}
          className="size-6 rounded-full ring-2 ring-card [&_*]:text-[10px]"
        />
      ))}
      {people.length > max && (
        <span className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium ring-2 ring-card">
          +{people.length - max}
        </span>
      )}
    </span>
  )
}

/** Actual cost against the budget as a thin bar; turns destructive above 100 %. */
export function BudgetBar({
  budget,
  actual,
  locale = "de-DE",
  currency = "EUR",
  labels: custom,
  className,
}: {
  budget: number
  actual: number
  locale?: string
  currency?: string
  labels?: Partial<Pick<JobCardLabels, "budget" | "budgetValue" | "overBudget">>
  className?: string
}) {
  const labels = { ...JOB_CARD_LABELS, ...custom }
  const ratio = budget > 0 ? actual / budget : 0
  const over = ratio > 1
  const text = fill(labels.budgetValue, {
    actual: money(actual, locale, currency),
    budget: money(budget, locale, currency),
  })
  return (
    <div className={cn("grid gap-1", className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{labels.budget}</span>
        <span
          className={cn("tabular-nums", over && "font-medium text-destructive")}
        >
          {text}
        </span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-label={labels.budget}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-valuetext={over ? `${text}, ${labels.overBudget}` : text}
      >
        <div
          className={cn(
            "h-full rounded-full",
            over ? "bg-destructive" : ratio > 0.85 ? "bg-warning" : "bg-primary"
          )}
          style={{ width: `${Math.min(ratio, 1) * 100}%` }}
        />
      </div>
    </div>
  )
}

/**
 * The status pipeline of a job (Anfrage → Besichtigung → Angebot → Beauftragt → In Arbeit →
 * Abnahme → Abgerechnet) as steps; with `onChange` every step is a button.
 */
export function JobPipeline({
  status,
  onChange,
  labels: custom,
  className,
}: {
  status: JobStatus
  onChange?: (status: JobStatus) => void
  labels?: Partial<Pick<JobCardLabels, "status" | "pipeline">>
  className?: string
}) {
  const labels = { ...JOB_STATUS_LABELS, ...custom?.status }
  const current = JOB_STATUSES.indexOf(status)
  return (
    <ol
      aria-label={custom?.pipeline ?? JOB_CARD_LABELS.pipeline}
      className={cn("flex w-full gap-1 overflow-x-auto", className)}
    >
      {JOB_STATUSES.map((s, i) => {
        const done = i < current
        const active = i === current
        const body = (
          <>
            <span
              className={cn(
                "h-1.5 w-full rounded-full",
                done ? "bg-primary" : active ? "bg-primary/60" : "bg-muted"
              )}
            />
            <span
              className={cn(
                "flex items-center gap-1 truncate text-xs",
                active ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {done && <CheckIcon className="size-3 shrink-0" aria-hidden />}
              {labels[s]}
            </span>
          </>
        )
        return (
          <li
            key={s}
            className="min-w-20 flex-1"
            aria-current={active ? "step" : undefined}
          >
            {onChange ? (
              <button
                type="button"
                onClick={() => onChange(s)}
                className="flex w-full flex-col gap-1.5 rounded-md p-1 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {body}
              </button>
            ) : (
              <div className="flex flex-col gap-1.5 p-1">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * A job (Auftrag) as a card: number, title, customer, site address, trade, status and priority,
 * the assigned team, the dates and the budget against the actual cost. With `onOpen` the whole
 * card is a button; `compact` hides the address and the budget, for board columns.
 */
export function JobCard({
  job,
  resources = [],
  onOpen,
  compact,
  locale = "de-DE",
  currency = "EUR",
  actions,
  labels: custom,
  className,
  ...props
}: {
  job: Job
  /** The team, to show the assignees' avatars. */
  resources?: Resource[]
  onOpen?: (job: Job) => void
  compact?: boolean
  locale?: string
  currency?: string
  /** Extra controls in the top right corner, e.g. a move menu. */
  actions?: React.ReactNode
  labels?: Partial<JobCardLabels>
  className?: string
} & Omit<React.ComponentProps<"article">, "children">) {
  const labels = jobCardLabels(custom)
  return (
    <article
      {...props}
      className={cn(
        "group/job relative flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground shadow-xs",
        onOpen && "transition-colors hover:border-foreground/20",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground">
          {job.number}
        </span>
        <JobPriorityIcon priority={job.priority} labels={labels.priority} />
        <div className="relative z-10 ml-auto flex items-center gap-1">
          {!compact && (
            <JobStatusBadge status={job.status} labels={labels.status} />
          )}
          {actions}
        </div>
      </div>
      <h3 className="text-sm leading-snug font-medium">
        {onOpen ? (
          <button
            type="button"
            onClick={() => onOpen(job)}
            className="text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            aria-label={fill(labels.open, {
              name: `${job.number} ${job.title}`,
            })}
          >
            {job.title}
          </button>
        ) : (
          job.title
        )}
      </h3>
      <div className="grid gap-1 text-xs text-muted-foreground">
        <span className="truncate text-foreground/80">{job.customer.name}</span>
        {!compact && (
          <span className="flex items-center gap-1 truncate">
            <MapPinIcon className="size-3 shrink-0" aria-hidden />
            {formatAddress(job.site)}
          </span>
        )}
      </div>
      {!compact && job.budget ? (
        <BudgetBar
          budget={job.budget}
          actual={job.actual ?? 0}
          locale={locale}
          currency={currency}
          labels={labels}
        />
      ) : null}
      <div className="mt-auto flex items-center gap-2 pt-1">
        <TradeTag trade={job.trade} labels={labels.trades} />
        {job.due && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarIcon className="size-3" aria-hidden />
            <span className="sr-only">{labels.due}</span>
            {formatDay(job.due, locale, { day: "numeric", month: "short" })}
          </span>
        )}
        <AssigneeStack
          ids={job.assignees}
          resources={resources}
          emptyLabel={labels.unassigned}
          className="ml-auto"
        />
      </div>
    </article>
  )
}
