import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronsUpIcon,
  CircleCheckIcon,
  ClockAlertIcon,
  ClockIcon,
  EqualIcon,
  type LucideIcon,
} from "lucide-react"

import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type TicketPriority = "low" | "normal" | "high" | "urgent"
export type TicketStatus = "open" | "pending" | "solved" | "closed"
/**
 * Where a ticket stands against its service level: `ok` (in time), `due` (soon), `breached`
 * (overdue), `met` (answered in time) or `none` (no target).
 */
export type SlaState = "ok" | "due" | "breached" | "met" | "none"

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Pending",
  solved: "Solved",
  closed: "Closed",
}

const PRIORITY_ICON: Record<TicketPriority, React.ElementType> = {
  low: ArrowDownIcon,
  normal: EqualIcon,
  high: ArrowUpIcon,
  urgent: ChevronsUpIcon,
}

const PRIORITY_CLASS: Record<TicketPriority, string> = {
  low: "text-muted-foreground",
  normal: "text-foreground",
  high: "text-warning",
  urgent: "text-destructive",
}

/** A ticket's priority: an arrow (down, equal, up, double up) coloured by urgency. */
export function PriorityBadge({
  priority,
  labels: custom,
  className,
}: {
  priority: TicketPriority
  labels?: Partial<Record<TicketPriority, string>>
  className?: string
}) {
  const labels = { ...TICKET_PRIORITY_LABELS, ...custom }
  const Icon = PRIORITY_ICON[priority]
  return (
    <Badge
      variant="outline"
      data-priority={priority}
      className={cn(
        "gap-1 font-normal",
        priority === "urgent" && "border-destructive/40",
        className
      )}
    >
      <Icon aria-hidden className={cn("size-3", PRIORITY_CLASS[priority])} />
      {labels[priority]}
    </Badge>
  )
}

const STATUS_TONE: Record<TicketStatus, Tone> = {
  open: "info",
  pending: "warning",
  solved: "success",
  closed: "neutral",
}

/** A ticket's status as a status badge: open blue, pending amber, solved green, closed grey. */
export function TicketStatusBadge({
  status,
  labels: custom,
  className,
}: {
  status: TicketStatus
  labels?: Partial<Record<TicketStatus, string>>
  className?: string
}) {
  const labels = { ...TICKET_STATUS_LABELS, ...custom }
  return (
    <StatusBadge tone={STATUS_TONE[status]} className={className}>
      {labels[status]}
    </StatusBadge>
  )
}

const SLA_CLASS: Record<SlaState, string> = {
  ok: "text-muted-foreground",
  due: "border-warning/40 text-warning",
  breached: "border-destructive/40 bg-destructive/10 text-destructive",
  met: "text-success",
  none: "text-muted-foreground",
}

// A distinct icon per state, so "due" and "breached" do not rely on colour alone.
const SLA_ICON: Record<SlaState, LucideIcon> = {
  ok: ClockIcon,
  due: ClockAlertIcon,
  breached: ClockAlertIcon,
  met: CircleCheckIcon,
  none: ClockIcon,
}

/**
 * The service level of a ticket: a state icon and a formatted text ("due in 2 h", "overdue 15 min",
 * "answered in 40 min") coloured by its state.
 */
export function SlaBadge({
  state,
  children,
  className,
}: {
  state: SlaState
  /** The text, formatted by the application. */
  children: React.ReactNode
  className?: string
}) {
  const Icon = SLA_ICON[state]
  return (
    <Badge
      variant="outline"
      data-sla={state}
      className={cn(
        "gap-1 font-normal tabular-nums",
        SLA_CLASS[state],
        className
      )}
    >
      <Icon aria-hidden className="size-3" />
      {children}
    </Badge>
  )
}
