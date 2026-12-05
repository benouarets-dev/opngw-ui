"use client"

import { SubscriptionPlans } from "@/components/opngw/subscription-plans"
import { CURRENCY, LOCALE, SUBSCRIPTION_PLANS } from "@/examples/commerce"

/** Selling plans with intervals, trials and price rules; add or edit a plan in the dialog. */
export default function SubscriptionPlansDemo() {
  return (
    <SubscriptionPlans
      className="w-full"
      defaultValue={SUBSCRIPTION_PLANS}
      examplePrice={3400}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
