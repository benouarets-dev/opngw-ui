"use client"

import * as React from "react"
import { toast } from "sonner"

import {
  PortalNewRequest,
  PortalTicketDetail,
  PortalTicketList,
} from "@/components/opngw/customer-portal"
import { done } from "@/examples/use-cases"
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  PORTAL_THREAD,
  PORTAL_TICKETS,
  wait,
} from "@/examples/support"

/**
 * The requester's portal: their requests with filters, a request's conversation with reply and
 * “Mark as solved”, and the new-request form that suggests articles while typing the subject.
 */
export default function CustomerPortalDemo() {
  const [tickets, setTickets] = React.useState(PORTAL_TICKETS)
  const [view, setView] = React.useState<string>("list")
  const open = tickets.find((t) => t.id === view)
  if (view === "new")
    return (
      <PortalNewRequest
        categories={HELP_CATEGORIES.map((c) => c.title)}
        articles={HELP_ARTICLES}
        onSubmit={async () => {
          await wait()
          return "#4840"
        }}
        onViewTicket={() => setView("list")}
        onCancel={() => setView("list")}
        className="w-full"
      />
    )
  if (open)
    return (
      <PortalTicketDetail
        ticket={open}
        entries={PORTAL_THREAD}
        onReply={done}
        onBack={() => setView("list")}
        onSolve={() =>
          setTickets((list) =>
            list.map((t) => (t.id === open.id ? { ...t, status: "solved" } : t))
          )
        }
        onRate={(a) => toast(`Thanks for rating ${a.score}/5`)}
        className="w-full"
      />
    )
  return (
    <PortalTicketList
      tickets={tickets}
      onSelect={setView}
      onNew={() => setView("new")}
      className="w-full"
    />
  )
}
