import { TicketList } from "@/components/opngw/ticket-list"
import { tickets } from "@/examples/use-cases"

export default function TicketListDemo() {
  return <TicketList tickets={tickets} selected="t1" className="w-full" />
}
