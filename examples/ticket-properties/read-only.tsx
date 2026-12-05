"use client"

import { SlaBadge } from "@/components/opngw/ticket-badges"
import { TicketProperties } from "@/components/opngw/ticket-properties"
import { AGENTS, done } from "@/examples/use-cases"

/** A closed ticket for a viewer without edit rights: the selects are read-only. */
export default function TicketPropertiesReadOnly() {
  return (
    <TicketProperties
      className="w-64"
      status="closed"
      priority="normal"
      agents={AGENTS}
      update={done}
      disabled
      details={[
        { label: "Requester", value: "Tomas Reiner" },
        { label: "Channel", value: "Email" },
        { label: "Closed", value: "Yesterday, 17:40" },
        {
          label: "Resolution",
          value: <SlaBadge state="met">solved in 2 h 10 min</SlaBadge>,
        },
      ]}
    />
  )
}
