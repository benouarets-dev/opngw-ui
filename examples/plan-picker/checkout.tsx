"use client"

import { toast } from "sonner"

import { PlanPicker } from "@/components/opngw/plan-picker"
import { plans } from "@/examples/gaps"

/** Yearly first; choosing waits for a checkout (a stand-in Server Action) with a spinner. */
export default function PlanPickerCheckout() {
  return (
    <PlanPicker
      plans={plans}
      defaultInterval="yearly"
      className="w-full"
      onChoose={async (plan, interval) => {
        await new Promise((resolve) => setTimeout(resolve, 1200))
        toast.success(`Checkout for ${plan} (${interval}) started`)
      }}
    />
  )
}
