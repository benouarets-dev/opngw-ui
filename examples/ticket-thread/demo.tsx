import { TicketThread } from "@/components/opngw/ticket-thread"
import { thread } from "@/examples/use-cases"

/** A conversation with requester and agent messages, an internal note and system events. */
export default function TicketThreadDemo() {
  return <TicketThread entries={thread} className="w-full max-w-2xl" />
}
