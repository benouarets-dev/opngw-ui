"use client"

import { TicketComposer } from "@/components/opngw/ticket-composer"
import { done } from "@/examples/use-cases"

/** The agent's composer: reply to the requester or switch to an internal note. */
export default function TicketComposerDemo() {
  return <TicketComposer send={done} className="w-full max-w-2xl" />
}
