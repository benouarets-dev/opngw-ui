import { TicketList } from "@/components/opngw/ticket-list"
import { tickets } from "@/examples/use-cases"

/** An inbox with unread tickets, SLA badges and the first ticket open. */
export default function TicketListDemo() {
  return <TicketList tickets={tickets} selected="t1" className="w-full" />
}
