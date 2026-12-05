"use client"

import * as React from "react"

import { UsageBilling } from "@/components/opngw/usage-billing"

import { invoices, plans, usage } from "../page-kit"

/** Plan, seats, usage, estimate, payment method and invoices; change the plan in a dialog. */
export default function UsageBillingDemo() {
  const [plan, setPlan] = React.useState("pro")
  return (
    <UsageBilling
      className="w-full"
      plans={plans}
      currentPlan={plan}
      renewsAt="2027-01-01"
      seats={{ used: 7, total: 10 }}
      usage={usage}
      period="Dec 1 – Dec 31"
      estimate="€212.40"
      card={{ brand: "Visa", last4: "4242", exp: "08/28" }}
      invoices={invoices.map((i) => ({ ...i, href: "#" }))}
      onChoosePlan={(p) => setPlan(p)}
      onUpdatePayment={() => {}}
    />
  )
}
