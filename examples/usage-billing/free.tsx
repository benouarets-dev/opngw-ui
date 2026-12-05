"use client"

import { UsageBilling } from "@/components/opngw/usage-billing"

import { plans, usage } from "../page-kit"

/** A free plan without a card or invoices yet. */
export default function UsageBillingFree() {
  return (
    <UsageBilling
      className="w-full"
      plans={plans}
      currentPlan="hobby"
      usage={usage.slice(0, 2)}
      estimate="€0.00"
      onChoosePlan={() => {}}
    />
  )
}
