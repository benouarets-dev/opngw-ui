import { TicketThread } from "@/components/opngw/ticket-thread"
import { thread } from "@/examples/use-cases"

export default function TicketThreadDemo() {
  return <TicketThread entries={thread} className="w-full max-w-2xl" />
}
