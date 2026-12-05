"use client"

import {
  ChevronDownIcon,
  InboxIcon,
  LayoutGridIcon,
  ListIcon,
  MailIcon,
  MessageCircleIcon,
  PhoneIcon,
} from "lucide-react"
import * as React from "react"

import { formatMinutes } from "@/components/opngw/commerce-format"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** An agent's availability. */
export type AgentStatus = "online" | "away" | "busy" | "offline"

/** A support channel with its own capacity. */
export type SupportChannel = "chat" | "email" | "phone"

/** A queue of unassigned work. */
export interface SupportQueue {
  id: string
  name: string
  waiting: number
  /** Minutes the oldest item waits. */
  longestWait?: number
  /** Items whose SLA is due within the hour. */
  atRisk?: number
  channel?: SupportChannel
}

/** Load against capacity per channel. */
export type ChannelLoad = Partial<
  Record<SupportChannel, { load: number; capacity: number }>
>

/** An agent of the team view. */
export interface TeamAgent {
  id: string
  name: string
  email: string
  status: AgentStatus
  team?: string
  /** "for 25 min". */
  since?: string
  load: ChannelLoad
  solvedToday?: number
}

/** The texts of the agent workspace. */
export interface AgentWorkspaceLabels {
  status: Record<AgentStatus, string>
  statusHints: Record<AgentStatus, string>
  setStatus: string
  channels: Record<SupportChannel, string>
  queues: string
  waiting: string
  longestWait: string
  atRisk: (count: number) => string
  capacity: string
  full: string
  team: string
  all: string
  grid: string
  table: string
  agent: string
  workload: string
  solvedToday: string
  noAgents: string
}

export const AGENT_WORKSPACE_LABELS: AgentWorkspaceLabels = {
  status: { online: "Online", away: "Away", busy: "Busy", offline: "Offline" },
  statusHints: {
    online: "Gets new chats and tickets",
    away: "No new chats; tickets wait",
    busy: "Finish current work, no new chats",
    offline: "Signed out of routing",
  },
  setStatus: "Set your status",
  channels: { chat: "Chats", email: "Tickets", phone: "Calls" },
  queues: "Queues",
  waiting: "waiting",
  longestWait: "Longest wait",
  atRisk: (count) => `${count} at risk`,
  capacity: "Your capacity",
  full: "Full",
  team: "Team",
  all: "All",
  grid: "Grid",
  table: "Table",
  agent: "Agent",
  workload: "Workload",
  solvedToday: "Solved today",
  noAgents: "Nobody matches.",
}

const DOT: Record<AgentStatus, string> = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-destructive",
  offline: "bg-muted-foreground/50",
}

const CHANNEL_ICON: Record<SupportChannel, React.ElementType> = {
  chat: MessageCircleIcon,
  email: MailIcon,
  phone: PhoneIcon,
}

/** A coloured dot of a status. */
export function AgentStatusDot({
  status,
  className,
}: {
  status: AgentStatus
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 rounded-full",
        DOT[status],
        className
      )}
    />
  )
}

/**
 * The agent's own status as a button with a menu of online, away, busy and offline (each with a
 * hint). Controlled with `value` or uncontrolled with `defaultValue`.
 */
export function AgentStatusMenu({
  value: valueProp,
  defaultValue = "online",
  onValueChange,
  name,
  email,
  labels: custom,
  className,
}: {
  value?: AgentStatus
  defaultValue?: AgentStatus
  onValueChange?: (status: AgentStatus) => void
  /** With name and email the trigger shows the avatar. */
  name?: string
  email?: string
  labels?: Partial<AgentWorkspaceLabels>
  className?: string
}) {
  const labels = { ...AGENT_WORKSPACE_LABELS, ...custom }
  const [inner, setInner] = React.useState(defaultValue)
  const value = valueProp ?? inner
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" className={cn("gap-2", className)} />}
      >
        {name && email ? (
          <span className="relative">
            <UserAvatar
              name={name}
              email={email}
              className="size-6 rounded-full"
            />
            <AgentStatusDot
              status={value}
              className="absolute -right-0.5 -bottom-0.5 size-2.5 ring-2 ring-background"
            />
          </span>
        ) : (
          <AgentStatusDot status={value} />
        )}
        {labels.status[value]}
        <ChevronDownIcon aria-hidden className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.setStatus}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(v: AgentStatus) => {
              setInner(v)
              onValueChange?.(v)
            }}
          >
            {(Object.keys(labels.status) as AgentStatus[]).map((s) => (
              <DropdownMenuRadioItem key={s} value={s} className="items-start">
                <AgentStatusDot status={s} className="mt-1.5" />
                <span className="flex flex-col">
                  <span>{labels.status[s]}</span>
                  <span className="text-xs text-muted-foreground">
                    {labels.statusHints[s]}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function LoadBar({
  load,
  capacity,
  label,
}: {
  load: number
  capacity: number
  label: string
}) {
  const share = capacity ? Math.min(1, load / capacity) : 0
  return (
    <span
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={capacity}
      aria-valuenow={load}
      className="block h-1.5 w-full overflow-hidden rounded-full bg-muted"
    >
      <span
        className={cn(
          "block h-full rounded-full transition-[width]",
          share >= 1
            ? "bg-destructive"
            : share >= 0.75
              ? "bg-warning"
              : "bg-success"
        )}
        style={{ width: `${share * 100}%` }}
      />
    </span>
  )
}

/** The agent's load against capacity per channel (chats 2/3, tickets 8/15, calls 0/1). */
export function AgentCapacity({
  load,
  layout = "stack",
  labels: custom,
  className,
}: {
  load: ChannelLoad
  layout?: "stack" | "inline"
  labels?: Partial<AgentWorkspaceLabels>
  className?: string
}) {
  const labels = { ...AGENT_WORKSPACE_LABELS, ...custom }
  return (
    <div
      data-slot="agent-capacity"
      aria-label={labels.capacity}
      role="group"
      className={cn(
        layout === "stack" ? "flex flex-col gap-2" : "flex flex-wrap gap-4",
        className
      )}
    >
      {(Object.keys(load) as SupportChannel[]).map((c) => {
        const v = load[c]!
        const Icon = CHANNEL_ICON[c]
        return (
          <div
            key={c}
            className={cn("flex flex-col gap-1", layout === "inline" && "w-32")}
          >
            <span className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Icon aria-hidden className="size-3.5" />
                {labels.channels[c]}
              </span>
              <span className="tabular-nums">
                {v.load >= v.capacity ? labels.full : `${v.load}/${v.capacity}`}
              </span>
            </span>
            <LoadBar
              load={v.load}
              capacity={v.capacity}
              label={labels.channels[c]}
            />
          </div>
        )
      })}
    </div>
  )
}

/**
 * Queue counts as tiles: waiting items, the longest wait and items at SLA risk per queue. A tile
 * is a button when `onSelect` is set; `selected` marks the open queue.
 */
export function QueueCounts({
  queues,
  selected,
  onSelect,
  locale = "en-US",
  labels: custom,
  className,
}: {
  queues: SupportQueue[]
  selected?: string
  onSelect?: (id: string) => void
  locale?: string
  labels?: Partial<AgentWorkspaceLabels>
  className?: string
}) {
  const labels = { ...AGENT_WORKSPACE_LABELS, ...custom }
  return (
    <ul
      data-slot="queue-counts"
      aria-label={labels.queues}
      className={cn("grid grid-cols-2 gap-2 sm:grid-cols-4", className)}
    >
      {queues.map((q) => {
        const Icon = q.channel ? CHANNEL_ICON[q.channel] : InboxIcon
        const body = (
          <>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon aria-hidden className="size-3.5" />
              <span className="truncate">{q.name}</span>
            </span>
            <span className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold tabular-nums">
                {q.waiting}
              </span>
              <span className="text-xs text-muted-foreground">
                {labels.waiting}
              </span>
            </span>
            <span className="flex flex-wrap gap-x-2 text-xs">
              {q.longestWait !== undefined && (
                <span className="text-muted-foreground">
                  {labels.longestWait} {formatMinutes(q.longestWait, locale)}
                </span>
              )}
              {q.atRisk ? (
                <span className="font-medium text-destructive">
                  {labels.atRisk(q.atRisk)}
                </span>
              ) : null}
            </span>
          </>
        )
        const cls = cn(
          "flex h-full w-full flex-col gap-1 rounded-xl border bg-card p-3 text-left",
          onSelect && "hover:bg-muted/50",
          selected === q.id && "border-primary ring-1 ring-primary"
        )
        return (
          <li key={q.id}>
            {onSelect ? (
              <button
                type="button"
                aria-pressed={selected === q.id}
                onClick={() => onSelect(q.id)}
                className={cls}
              >
                {body}
              </button>
            ) : (
              <div className={cls}>{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The team's presence and workload: status filter chips with counts, then the agents as cards
 * (grid) or rows (table) with status, team, load per channel against capacity and solved today,
 * sorted by status and free capacity.
 */
export function TeamPresence({
  agents,
  defaultView = "grid",
  labels: custom,
  className,
}: {
  agents: TeamAgent[]
  defaultView?: "grid" | "table"
  labels?: Partial<AgentWorkspaceLabels>
  className?: string
}) {
  const labels = { ...AGENT_WORKSPACE_LABELS, ...custom }
  const [view, setView] = React.useState(defaultView)
  const [filter, setFilter] = React.useState<AgentStatus | "all">("all")
  const order: AgentStatus[] = ["online", "busy", "away", "offline"]
  const used = (a: TeamAgent) => {
    const values = Object.values(a.load)
    const load = values.reduce((s, v) => s + (v?.load ?? 0), 0)
    const cap = values.reduce((s, v) => s + (v?.capacity ?? 0), 0)
    return cap ? load / cap : 0
  }
  const list = agents
    .filter((a) => filter === "all" || a.status === filter)
    .sort(
      (a, b) =>
        order.indexOf(a.status) - order.indexOf(b.status) || used(a) - used(b)
    )
  const chip = (value: AgentStatus | "all", label: string, count: number) => (
    <Button
      key={value}
      size="sm"
      variant={filter === value ? "secondary" : "ghost"}
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
    >
      {value !== "all" && <AgentStatusDot status={value} />}
      {label}
      <span className="text-muted-foreground tabular-nums">{count}</span>
    </Button>
  )
  return (
    <section
      data-slot="team-presence"
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label={labels.team}
          className="flex flex-wrap gap-1"
        >
          {chip("all", labels.all, agents.length)}
          {order.map((s) =>
            chip(
              s,
              labels.status[s],
              agents.filter((a) => a.status === s).length
            )
          )}
        </div>
        <div role="group" aria-label={labels.team} className="flex gap-1">
          <Button
            size="icon-sm"
            variant={view === "grid" ? "secondary" : "ghost"}
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
          >
            <LayoutGridIcon />
            <span className="sr-only">{labels.grid}</span>
          </Button>
          <Button
            size="icon-sm"
            variant={view === "table" ? "secondary" : "ghost"}
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
          >
            <ListIcon />
            <span className="sr-only">{labels.table}</span>
          </Button>
        </div>
      </div>
      {list.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {labels.noAgents}
        </p>
      ) : view === "grid" ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-3 rounded-xl border bg-card p-4"
            >
              <div className="flex items-center gap-3">
                <span className="relative">
                  <UserAvatar
                    name={a.name}
                    email={a.email}
                    className="size-9 rounded-full"
                  />
                  <AgentStatusDot
                    status={a.status}
                    className="absolute -right-0.5 -bottom-0.5 ring-2 ring-card"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{a.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {labels.status[a.status]}
                    {a.since && ` ${a.since}`}
                    {a.team && ` · ${a.team}`}
                  </span>
                </span>
                {a.solvedToday !== undefined && (
                  <span className="text-right">
                    <span className="block text-lg font-semibold tabular-nums">
                      {a.solvedToday}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {labels.solvedToday}
                    </span>
                  </span>
                )}
              </div>
              <AgentCapacity load={a.load} labels={custom} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">{labels.agent}</th>
                <th className="px-3 py-2 font-medium">{labels.team}</th>
                <th className="px-3 py-2 font-medium">{labels.workload}</th>
                <th className="px-3 py-2 text-right font-medium">
                  {labels.solvedToday}
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t">
                  <td className="px-3 py-2">
                    <span className="flex items-center gap-2">
                      <AgentStatusDot status={a.status} />
                      <span className="font-medium whitespace-nowrap">
                        {a.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {labels.status[a.status]}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{a.team}</td>
                  <td className="px-3 py-2">
                    <AgentCapacity
                      load={a.load}
                      layout="inline"
                      labels={custom}
                    />
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {a.solvedToday}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
