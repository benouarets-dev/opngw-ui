"use client"

import { TicketForm } from "@/components/opngw/ticket-form"
import { done } from "@/examples/use-cases"

/** The form a requester fills to open a ticket. */
export default function TicketFormDemo() {
  return (
    <TicketForm
      submit={done}
      className="w-full max-w-2xl"
      categories={[
        { value: "orders", label: "Orders and payment" },
        { value: "account", label: "Account and login" },
        { value: "bug", label: "Something is broken" },
        { value: "other", label: "Something else" },
      ]}
    />
  )
}
