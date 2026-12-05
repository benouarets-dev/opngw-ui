import {
  CircleAlertIcon,
  CpuIcon,
  PauseIcon,
  PlayIcon,
  TicketIcon,
} from "lucide-react"

import {
  AGENT_STATUS_LABELS,
  AgentAvatar,
  type AgentStatusLabels,
  AgentStatusBadge,
  type AgentSummary,
  budgetTone,
  formatCost,
  formatRelative,
} from "@/components/opngw/agent-avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** The texts of the agent card. */
export interface AgentCardLabels {
  /** Before the current task while working. */
  workingOn: string
  /** Before the current task while waiting for approval. */
  waitingOn: string
  /** When the agent has no task. */
  noTask: string
  /** Accessible name of the model chip. */
  model: string
  /** The spend line: `{spend}`, `{budget}`. */
  spend: string
  /** The spend line without a budget: `{spend}`. */
  spendOnly: string
  /** Accessible name of the budget meter: `{name}`. */
  budget: string
  /** `{time}` is relative ("5 min ago"). */
  lastRun: string
  /** `{time}` is relative ("in 15 min"). */
  nextRun: string
  /** No heartbeat scheduled. */
  noSchedule: string
  pause: string
  resume: string
  loading: string
  status?: Partial<AgentStatusLabels>
}

export const AGENT_CARD_LABELS: AgentCardLabels = {
  workingOn: "Working on",
  waitingOn: "Waiting with",
  noTask: "No task assigned",
  model: "Model",
  spend: "{spend} of {budget}",
  spendOnly: "{spend} spent",
  budget: "Budget of {name}",
  lastRun: "Last run {time}",
  nextRun: "Next {time}",
  noSchedule: "No heartbeat scheduled",
  pause: "Pause",
  resume: "Resume",
  loading: "Loading agent",
  status: undefined,
}

const BAR: Record<string, string> = {
  success: "bg-primary",
  warning: "bg-warning",
  danger: "bg-destructive",
  neutral: "bg-primary",
}

/**
 * One agent at a glance: avatar with a state dot, name, role, the state as icon and label, the
 * model, what it is working on (or why it stopped), the spend against the period's budget and
 * the last and next heartbeat. `onPause` / `onResume` add a pause or resume button; `selection`
 * takes a checkbox for rosters and `actions` a menu. Fits a sidebar as well as a grid.
 */
export function AgentCard({
  agent,
  now,
  onPause,
  onResume,
  selection,
  actions,
  warnAt = 0.8,
  loading = false,
  locale,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  agent: AgentSummary
  /** The reference time of "5 min ago"; fix it so server and browser render the same. */
  now: string
  /** Shows a pause button while the agent is not paused. */
  onPause?: (id: string) => void
  /** Shows a resume button while the agent is paused or stopped. */
  onResume?: (id: string) => void
  /** Top left, e.g. a checkbox in a roster. */
  selection?: React.ReactNode
  /** Top right, e.g. a menu. */
  actions?: React.ReactNode
  /** The share of the budget from which the bar turns amber (0–1). */
  warnAt?: number
  /** A skeleton while the agent loads. */
  loading?: boolean
  /** For money and times; defaults to "en-US". */
  locale?: string
  labels?: Partial<AgentCardLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...AGENT_CARD_LABELS, ...custom }
  if (loading) {
    return (
      <article
        data-slot="agent-card"
        aria-busy
        aria-label={labels.loading}
        className={cn(
          "flex flex-col gap-3 rounded-xl border bg-card p-4",
          className
        )}
      >
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-lg" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-2 w-full rounded-full" />
      </article>
    )
  }
  const currency = agent.currency ?? "USD"
  const spend = agent.spend ?? 0
  const share = agent.budget ? spend / agent.budget : 0
  const tone = budgetTone(spend, agent.budget, warnAt)
  const stopped = agent.status === "paused" || agent.status === "error"
  const task = agent.currentTask
  return (
    <article
      data-slot="agent-card"
      data-status={agent.status}
      aria-labelledby={`agent-card-${agent.id}`}
      className={cn(
        "@container flex min-w-0 flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <header className="flex items-start gap-3">
        {selection}
        <AgentAvatar
          agent={agent}
          status={agent.status}
          size="lg"
          labels={{ ...AGENT_STATUS_LABELS, ...labels.status }}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 id={`agent-card-${agent.id}`} className="truncate font-medium">
            {agent.href ? (
              <LinkAs
                href={agent.href}
                className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {agent.name}
              </LinkAs>
            ) : (
              agent.name
            )}
          </h3>
          <p className="truncate text-sm text-muted-foreground">{agent.role}</p>
        </div>
        {(onPause || onResume || actions) && (
          <div className="-mt-1 -mr-1 flex shrink-0 items-center gap-0.5">
            {stopped
              ? onResume && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${labels.resume} ${agent.name}`}
                    title={labels.resume}
                    onClick={() => onResume(agent.id)}
                  >
                    <PlayIcon />
                  </Button>
                )
              : onPause && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`${labels.pause} ${agent.name}`}
                    title={labels.pause}
                    onClick={() => onPause(agent.id)}
                  >
                    <PauseIcon />
                  </Button>
                )}
            {actions}
          </div>
        )}
      </header>
      <div className="flex flex-wrap items-center gap-1.5">
        <AgentStatusBadge status={agent.status} labels={labels.status} />
        {agent.model && (
          <span
            title={labels.model}
            className="inline-flex h-5 min-w-0 items-center gap-1 rounded-4xl border px-2 font-mono text-xs text-muted-foreground"
          >
            <CpuIcon aria-hidden className="size-3 shrink-0" />
            <span className="sr-only">{labels.model}: </span>
            <span className="truncate">{agent.model}</span>
          </span>
        )}
      </div>
      {agent.status === "error" && agent.error ? (
        <p className="flex items-start gap-1.5 text-sm text-destructive">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0">{agent.error}</span>
        </p>
      ) : task ? (
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <span className="text-xs text-muted-foreground">
            {agent.status === "waiting" ? labels.waitingOn : labels.workingOn}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <TicketIcon
              aria-hidden
              className="size-3.5 shrink-0 text-muted-foreground"
            />
            {task.key && (
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {task.key}
              </span>
            )}
            {task.href ? (
              <LinkAs
                href={task.href}
                className="min-w-0 truncate rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {task.title}
              </LinkAs>
            ) : (
              <span className="min-w-0 truncate">{task.title}</span>
            )}
          </span>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{labels.noTask}</p>
      )}
      {(agent.spend !== undefined || agent.budget !== undefined) && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-muted-foreground tabular-nums">
              {agent.budget
                ? labels.spend
                    .replace("{spend}", formatCost(spend, currency, locale))
                    .replace(
                      "{budget}",
                      formatCost(agent.budget, currency, locale)
                    )
                : labels.spendOnly.replace(
                    "{spend}",
                    formatCost(spend, currency, locale)
                  )}
            </span>
            {agent.budget ? (
              <span
                className={cn(
                  "font-medium tabular-nums",
                  tone === "danger" && "text-destructive",
                  tone === "warning" && "text-warning"
                )}
              >
                {new Intl.NumberFormat(locale ?? "en-US", {
                  style: "percent",
                }).format(share)}
              </span>
            ) : null}
          </div>
          {agent.budget ? (
            <div
              role="meter"
              aria-label={labels.budget.replace("{name}", agent.name)}
              aria-valuemin={0}
              aria-valuemax={agent.budget}
              aria-valuenow={Math.min(spend, agent.budget)}
              aria-valuetext={labels.spend
                .replace("{spend}", formatCost(spend, currency, locale))
                .replace(
                  "{budget}",
                  formatCost(agent.budget, currency, locale)
                )}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn("h-full rounded-full", BAR[tone])}
                style={{ width: `${Math.min(share, 1) * 100}%` }}
              />
            </div>
          ) : null}
        </div>
      )}
      {(agent.lastRunAt || agent.nextRunAt !== undefined) && (
        <footer className="flex flex-wrap gap-x-3 gap-y-0.5 border-t pt-3 text-xs text-muted-foreground">
          {agent.lastRunAt && (
            <time dateTime={agent.lastRunAt}>
              {labels.lastRun.replace(
                "{time}",
                formatRelative(agent.lastRunAt, now, locale)
              )}
            </time>
          )}
          {agent.nextRunAt ? (
            <time dateTime={agent.nextRunAt}>
              {labels.nextRun.replace(
                "{time}",
                formatRelative(agent.nextRunAt, now, locale)
              )}
            </time>
          ) : (
            !stopped && <span>{labels.noSchedule}</span>
          )}
        </footer>
      )}
    </article>
  )
}
