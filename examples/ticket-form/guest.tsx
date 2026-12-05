"use client"

import { TicketForm } from "@/components/opngw/ticket-form"
import { done } from "@/examples/use-cases"

/** A visitor without an account: the form asks for a reply address and starts on "Orders". */
export default function TicketFormGuest() {
  return (
    <TicketForm
      submit={done}
      collectEmail
      defaults={{ category: "orders", subject: "Order 7731-B not confirmed" }}
      className="w-full max-w-2xl"
      categories={[
        { value: "orders", label: "Orders and payment" },
        { value: "shipping", label: "Shipping and returns" },
        { value: "other", label: "Something else" },
      ]}
    />
  )
}
