import {
  BotIcon,
  CircleAlertIcon,
  CircleDashedIcon,
  HandIcon,
  LoaderCircleIcon,
  type LucideIcon,
  PauseCircleIcon,
} from "lucide-react"

import { type Tone, TONE_TEXT } from "@/components/opngw/status-badge"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

/** What an agent is doing right now. */
export type AgentStatus = "idle" | "working" | "waiting" | "paused" | "error"

/** An agent or a human in the company, as every agents item names them. */
export interface AgentRef {
  id: string
  name: string
  /** Agents get a square tile with a bot mark, humans their initials in a circle. */
  kind?: "agent" | "human"
  /** "CTO", "Frontend engineer". */
  role?: string
  /** Picks a human's avatar colour. */
  email?: string
  /** 1–5: the chart colour of the agent's tile, so an agent keeps its colour everywhere. */
  color?: 1 | 2 | 3 | 4 | 5
  /** The agent's page. */
  href?: string
}

/** An agent as cards, rosters and the org chart show it; amounts in `currency` units. */
export interface AgentSummary extends AgentRef {
  role: string
  status: AgentStatus
  /** The model it runs on, e.g. "orbit-large". */
  model?: string
  /** The id of the agent or human it reports to. */
  reportsTo?: string
  /** What it is working on (or waiting with). */
  currentTask?: { key?: string; title: string; href?: string }
  /** Spend in the current budget period. */
  spend?: number
  /** The budget of the period; spend at or above it stops the agent. */
  budget?: number
  /** ISO 4217, default USD. */
  currency?: string
  /** ISO times of the last and the next heartbeat. */
  lastRunAt?: string
  nextRunAt?: string
  /** Why it stopped, shown in the `error` state. */
  error?: string
}

/** The texts of the agent states. */
export interface AgentStatusLabels {
  idle: string
  working: string
  waiting: string
  paused: string
  error: string
}

export const AGENT_STATUS_LABELS: AgentStatusLabels = {
  idle: "Idle",
  working: "Working",
  waiting: "Waiting for approval",
  paused: "Paused",
  error: "Error",
}

/** Tone and icon of each state, shared by every agents item. */
export const AGENT_STATUS: Record<
  AgentStatus,
  { tone: Tone; icon: LucideIcon }
> = {
  idle: { tone: "neutral", icon: CircleDashedIcon },
  working: { tone: "info", icon: LoaderCircleIcon },
  waiting: { tone: "warning", icon: HandIcon },
  paused: { tone: "neutral", icon: PauseCircleIcon },
  error: { tone: "danger", icon: CircleAlertIcon },
}

const DOT: Record<AgentStatus, string> = {
  idle: "bg-muted-foreground/60",
  working: "bg-info",
  waiting: "bg-warning",
  paused: "bg-muted-foreground/30",
  error: "bg-destructive",
}

const TILE: Record<NonNullable<AgentRef["color"]>, string> = {
  1: "bg-chart-1/15 [&_svg]:text-chart-1",
  2: "bg-chart-2/15 [&_svg]:text-chart-2",
  3: "bg-chart-3/15 [&_svg]:text-chart-3",
  4: "bg-chart-4/15 [&_svg]:text-chart-4",
  5: "bg-chart-5/15 [&_svg]:text-chart-5",
}

/**
 * An agent's or a human's picture: agents a square tile in their chart colour with a bot mark
 * and the first letters of the name, humans their initials in a circle. `status` adds a dot in
 * the corner, named for screen readers.
 */
export function AgentAvatar({
  agent,
  status,
  size = "md",
  labels: custom,
  className,
}: {
  agent: AgentRef
  /** A corner dot for the agent's state. */
  status?: AgentStatus
  /** `sm` 24px, `md` 32px, `lg` 40px. */
  size?: "sm" | "md" | "lg"
  labels?: Partial<AgentStatusLabels>
  className?: string
}) {
  const labels = { ...AGENT_STATUS_LABELS, ...custom }
  const box = size === "sm" ? "size-6" : size === "lg" ? "size-10" : "size-8"
  return (
    <span
      data-slot="agent-avatar"
      className={cn("relative inline-flex shrink-0", box, className)}
    >
      {agent.kind === "human" ? (
        <UserAvatar
          name={agent.name}
          email={agent.email}
          className={cn(
            box,
            "rounded-full *:rounded-full",
            size === "sm" && "[&_[data-slot=avatar-fallback]]:text-[10px]"
          )}
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex size-full items-center justify-center rounded-lg border text-foreground",
            TILE[agent.color ?? 1]
          )}
        >
          <BotIcon
            className={cn(
              size === "sm" ? "size-3.5" : size === "lg" ? "size-5" : "size-4"
            )}
          />
        </span>
      )}
      {status && (
        <span
          role="img"
          aria-label={labels[status]}
          title={labels[status]}
          className={cn(
            "absolute -right-0.5 -bottom-0.5 rounded-full ring-2 ring-background",
            size === "sm" ? "size-2" : "size-2.5",
            DOT[status],
            status === "working" && "animate-pulse motion-reduce:animate-none"
          )}
        />
      )}
    </span>
  )
}

/** An agent's state as an outline badge with the state's icon and its name. */
export function AgentStatusBadge({
  status,
  labels: custom,
  className,
}: {
  status: AgentStatus
  labels?: Partial<AgentStatusLabels>
  className?: string
}) {
  const labels = { ...AGENT_STATUS_LABELS, ...custom }
  const { tone, icon: Icon } = AGENT_STATUS[status]
  return (
    <Badge
      variant="outline"
      data-slot="agent-status-badge"
      data-status={status}
      className={cn("gap-1.5 font-normal", className)}
    >
      <Icon
        aria-hidden
        className={cn(
          TONE_TEXT[tone],
          status === "working" && "animate-spin motion-reduce:animate-none"
        )}
      />
      {labels[status]}
    </Badge>
  )
}

/** An agent's name with its avatar and, below, its role; the name links when `href` is set. */
export function AgentName({
  agent,
  status,
  size = "sm",
  linkAs: LinkAs = "a",
  className,
}: {
  agent: AgentRef
  status?: AgentStatus
  size?: "sm" | "md"
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  return (
    <span
      data-slot="agent-name"
      className={cn("inline-flex min-w-0 items-center gap-2", className)}
    >
      <AgentAvatar agent={agent} status={status} size={size} />
      <span className="flex min-w-0 flex-col leading-tight">
        {agent.href ? (
          <LinkAs
            href={agent.href}
            className="truncate rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {agent.name}
          </LinkAs>
        ) : (
          <span className="truncate text-sm font-medium">{agent.name}</span>
        )}
        {agent.role && size === "md" && (
          <span className="truncate text-xs text-muted-foreground">
            {agent.role}
          </span>
        )}
      </span>
    </span>
  )
}

/** Money as the agents items show it: "$12.40", and "<$0.01" for tiny amounts. */
export function formatCost(
  value: number,
  currency = "USD",
  locale?: string
): string {
  const format = new Intl.NumberFormat(locale ?? "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (value > 0 && value < 0.01) return `<${format.format(0.01)}`
  return format.format(value)
}

/** Token counts, compact: "12.4K". */
export function formatTokens(value: number, locale?: string): string {
  return new Intl.NumberFormat(locale ?? "en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

/** A duration in milliseconds: "850 ms", "12.4 s", "3 min 5 s". */
export function formatDuration(ms: number, locale?: string): string {
  const unit = (n: number, u: string, digits = 0) =>
    new Intl.NumberFormat(locale ?? "en-US", {
      style: "unit",
      unit: u,
      unitDisplay: "short",
      maximumFractionDigits: digits,
    }).format(n)
  if (ms < 1000) return unit(Math.round(ms), "millisecond")
  if (ms < 60_000) return unit(ms / 1000, "second", 1)
  const minutes = Math.floor(ms / 60_000)
  const seconds = Math.round((ms % 60_000) / 1000)
  return seconds
    ? `${unit(minutes, "minute")} ${unit(seconds, "second")}`
    : unit(minutes, "minute")
}

/** A date and time: "Dec 5, 09:30". Fix `timeZone` so server and browser agree (default UTC). */
export function formatDateTime(
  iso: string,
  locale?: string,
  timeZone?: string,
  options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }
): string {
  return new Intl.DateTimeFormat(locale ?? "en-US", {
    timeZone: timeZone ?? "UTC",
    ...options,
  }).format(new Date(iso))
}

/** How long ago `iso` was, seen from `now`: "5 min ago", "in 2 hours". */
export function formatRelative(
  iso: string,
  now: string,
  locale?: string
): string {
  const seconds = (new Date(iso).getTime() - new Date(now).getTime()) / 1000
  const format = new Intl.RelativeTimeFormat(locale ?? "en-US", {
    numeric: "auto",
    style: "short",
  })
  const abs = Math.abs(seconds)
  if (abs < 60) return format.format(Math.round(seconds), "second")
  if (abs < 3600) return format.format(Math.round(seconds / 60), "minute")
  if (abs < 86_400) return format.format(Math.round(seconds / 3600), "hour")
  return format.format(Math.round(seconds / 86_400), "day")
}

/** The tone of a spend against its budget: amber from `warnAt`, red at or above the limit. */
export function budgetTone(spend: number, budget?: number, warnAt = 0.8): Tone {
  if (!budget) return "neutral"
  const share = spend / budget
  if (share >= 1) return "danger"
  if (share >= warnAt) return "warning"
  return "success"
}
