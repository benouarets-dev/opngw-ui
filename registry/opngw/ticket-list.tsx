import { InboxIcon, PaperclipIcon } from "lucide-react"

import { EmptyState } from "@/components/opngw/empty-state"
import {
  PriorityBadge,
  SlaBadge,
  type SlaState,
  type TicketPriority,
  type TicketStatus,
  TicketStatusBadge,
} from "@/components/opngw/ticket-badges"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/** A ticket as the inbox lists it; times come formatted. */
export interface TicketSummary {
  id: string
  /** The number people refer to (`#1042`). */
  number: string
  subject: string
  href: string
  requester: string
  status: TicketStatus
  priority: TicketPriority
  /** The agent it is assigned to. */
  assignee?: string
  /** "5 min ago". */
  updated: string
  /** The last message, one line. */
  preview?: string
  sla?: { state: SlaState; label: string }
  attachments?: number
  /** Not read by the agent yet. */
  unread?: boolean
}

/** The texts of the ticket list. */
export interface TicketListLabels {
  unassigned: string
  /** Read by screen readers for unread tickets. */
  unread?: string
  /** The accessible name of the attachment count. */
  attachments?: string
  emptyTitle: string
  emptyDescription: string
  priority?: Partial<Record<TicketPriority, string>>
  status?: Partial<Record<TicketStatus, string>>
}

export const TICKET_LIST_LABELS: TicketListLabels = {
  unassigned: "Unassigned",
  unread: "Unread",
  attachments: "Attachments",
  emptyTitle: "No tickets",
  emptyDescription: "Nothing matches these filters.",
}

/**
 * A support inbox: one row per ticket with number, subject, the last message, requester,
 * status, priority, the SLA and the assignee. Unread tickets are bold with a dot; the selected
 * one is highlighted. Filters live above it (`LinkTabs`, `FilterMenu`, `SearchField`).
 */
export function TicketList({
  tickets,
  selected,
  loading = false,
  empty,
  labels: custom,
  linkAs: LinkAs = "a",
  className,
}: {
  tickets: TicketSummary[]
  /** The open ticket's id. */
  selected?: string
  /** Skeleton rows while the tickets load. */
  loading?: boolean
  /** Replaces the empty state (e.g. "Inbox zero" with a link to solved tickets). */
  empty?: React.ReactNode
  labels?: Partial<TicketListLabels>
  /** A framework link (e.g. Next.js `Link`); defaults to `<a>`. */
  linkAs?: React.ElementType
  className?: string
}) {
  const labels = { ...TICKET_LIST_LABELS, ...custom }
  if (loading) {
    return (
      <ul
        data-slot="ticket-list"
        aria-busy
        className={cn("divide-y overflow-hidden rounded-xl border", className)}
      >
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="flex gap-3 px-4 py-3">
            <span className="w-2 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="flex gap-2">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-14" />
              </div>
              <Skeleton className="h-4 w-4/5" />
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-14 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    )
  }
  if (tickets.length === 0) {
    if (empty) return empty
    return (
      <EmptyState
        icon={InboxIcon}
        title={labels.emptyTitle}
        description={labels.emptyDescription}
      />
    )
  }
  return (
    <ul
      data-slot="ticket-list"
      className={cn("divide-y overflow-hidden rounded-xl border", className)}
    >
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <LinkAs
            href={ticket.href}
            aria-current={ticket.id === selected ? "page" : undefined}
            className={cn(
              "flex gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
              ticket.id === selected && "bg-muted"
            )}
          >
            <span className="flex w-2 shrink-0 justify-center pt-2">
              {ticket.unread && (
                <>
                  <span className="size-2 rounded-full bg-info" aria-hidden />
                  <span className="sr-only">{labels.unread}</span>
                </>
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-baseline gap-2">
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  {ticket.number}
                </span>
                <span
                  className={cn(
                    "truncate text-sm",
                    ticket.unread ? "font-semibold" : "font-medium"
                  )}
                >
                  {ticket.subject}
                </span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
                  {ticket.updated}
                </span>
              </div>
              {ticket.preview && (
                <p className="truncate text-sm text-muted-foreground">
                  <span className="text-foreground">{ticket.requester}:</span>{" "}
                  {ticket.preview}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-1.5">
                <TicketStatusBadge
                  status={ticket.status}
                  labels={labels.status}
                />
                <PriorityBadge
                  priority={ticket.priority}
                  labels={labels.priority}
                />
                {ticket.sla && ticket.sla.state !== "none" && (
                  <SlaBadge state={ticket.sla.state}>
                    {ticket.sla.label}
                  </SlaBadge>
                )}
                {(ticket.attachments ?? 0) > 0 && (
                  <span
                    title={labels.attachments}
                    className="inline-flex items-center gap-0.5 text-xs text-muted-foreground"
                  >
                    <PaperclipIcon aria-hidden className="size-3" />
                    <span className="sr-only">{labels.attachments}:</span>
                    {ticket.attachments}
                  </span>
                )}
                <span className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                  {ticket.assignee ? (
                    <>
                      <UserAvatar
                        name={ticket.assignee}
                        email={ticket.assignee}
                        className="size-5 rounded-md text-[10px]"
                      />
                      <span className="hidden max-w-32 truncate sm:inline">
                        {ticket.assignee}
                      </span>
                    </>
                  ) : (
                    labels.unassigned
                  )}
                </span>
              </div>
            </div>
          </LinkAs>
        </li>
      ))}
    </ul>
  )
}
