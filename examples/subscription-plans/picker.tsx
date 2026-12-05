"use client"

import * as React from "react"

import { SubscriptionPlanPicker } from "@/components/opngw/subscription-plans"
import { CURRENCY, LOCALE, SUBSCRIPTION_PLANS } from "@/examples/commerce"

/** The product page's purchase option: one-time or subscribe and save. */
export default function SubscriptionPlanPickerDemo() {
  const [plan, setPlan] = React.useState<string | null>("sp1")
  return (
    <div className="w-full max-w-sm">
      <SubscriptionPlanPicker
        plans={SUBSCRIPTION_PLANS}
        price={3400}
        value={plan}
        onValueChange={setPlan}
        locale={LOCALE}
        currency={CURRENCY}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        plan = {String(plan)}
      </p>
    </div>
  )
}
