"use client"

import { SlaBadge } from "@/components/opngw/ticket-badges"
import { TicketProperties } from "@/components/opngw/ticket-properties"
import { AGENTS, done } from "@/examples/use-cases"

/** A ticket's sidebar: status, priority, assignee and the requester. */
export default function TicketPropertiesDemo() {
  return (
    <TicketProperties
      className="w-64"
      status="open"
      priority="urgent"
      assignee="Ada Brandt"
      agents={AGENTS}
      update={done}
      details={[
        { label: "Requester", value: "Mara Jensen" },
        { label: "Channel", value: "Web form" },
        { label: "Created", value: "Today, 09:12" },
        {
          label: "First response",
          value: <SlaBadge state="breached">overdue 12 min</SlaBadge>,
        },
      ]}
    />
  )
}
