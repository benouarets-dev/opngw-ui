import { TicketList } from "@/components/opngw/ticket-list"

/** Skeleton rows while the inbox loads, and the empty state once a filter matches nothing. */
export default function TicketListLoading() {
  return (
    <div className="grid w-full gap-6">
      <TicketList tickets={[]} loading />
      <TicketList
        tickets={[]}
        labels={{
          emptyTitle: "Inbox zero",
          emptyDescription: "No open tickets are assigned to you.",
        }}
      />
    </div>
  )
}
