"use client"

import { TicketComposer } from "@/components/opngw/ticket-composer"
import { done } from "@/examples/use-cases"

/** The requester's view: replies only, no internal notes. */
export default function TicketComposerRequester() {
  return (
    <TicketComposer
      send={done}
      canNote={false}
      className="w-full max-w-2xl"
      labels={{ replyPlaceholder: "Add more details…", sendReply: "Send" }}
    />
  )
}
