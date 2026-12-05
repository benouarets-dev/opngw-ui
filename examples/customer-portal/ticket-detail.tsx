"use client"

import { toast } from "sonner"

import { PortalTicketDetail } from "@/components/opngw/customer-portal"
import { done } from "@/examples/use-cases"
import { PORTAL_THREAD, PORTAL_TICKETS } from "@/examples/support"

/** A solved request: the notice, the CSAT survey and the reply box to reopen it. */
export default function PortalTicketDetailExample() {
  return (
    <PortalTicketDetail
      ticket={{ ...PORTAL_TICKETS[0], status: "solved" }}
      entries={PORTAL_THREAD}
      onReply={done}
      onRate={(a) => toast(`Rated ${a.score}/5`)}
      className="w-full"
    />
  )
}
