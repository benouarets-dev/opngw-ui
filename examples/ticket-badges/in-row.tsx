import {
  PriorityBadge,
  SlaBadge,
  TicketStatusBadge,
} from "@/components/opngw/ticket-badges"

/** The badges as a ticket row combines them, with German labels passed through `labels`. */
export default function TicketBadgesInRow() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-xl border px-4 py-3">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-xs text-muted-foreground">#2318</span>
        <span className="truncate text-sm font-medium">
          Rechnung doppelt abgebucht
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <TicketStatusBadge status="pending" labels={{ pending: "Wartend" }} />
        <PriorityBadge priority="high" labels={{ high: "Hoch" }} />
        <SlaBadge state="due">fällig in 25 Min.</SlaBadge>
      </div>
    </div>
  )
}
