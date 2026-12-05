import {
  PriorityBadge,
  SlaBadge,
  TicketStatusBadge,
} from "@/components/opngw/ticket-badges"

/** Every priority, status and SLA state side by side. */
export default function TicketBadgesDemo() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <PriorityBadge priority="low" />
        <PriorityBadge priority="normal" />
        <PriorityBadge priority="high" />
        <PriorityBadge priority="urgent" />
      </div>
      <div className="flex flex-wrap gap-2">
        <TicketStatusBadge status="open" />
        <TicketStatusBadge status="pending" />
        <TicketStatusBadge status="solved" />
        <TicketStatusBadge status="closed" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SlaBadge state="ok">due in 3 h</SlaBadge>
        <SlaBadge state="due">due in 25 min</SlaBadge>
        <SlaBadge state="breached">overdue 12 min</SlaBadge>
        <SlaBadge state="met">answered in 34 min</SlaBadge>
      </div>
    </div>
  )
}
