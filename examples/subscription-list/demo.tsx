"use client"

import { SubscriptionList } from "@/components/opngw/subscription-list"
import {
  CURRENCY,
  LOCALE,
  SUBSCRIPTIONS,
  SWAP_OPTIONS,
} from "@/examples/commerce"

/** All subscriptions for the merchant: filter by status, pause, skip, swap or cancel with a reason. */
export default function SubscriptionListDemo() {
  return (
    <SubscriptionList
      className="w-full"
      subscriptions={SUBSCRIPTIONS}
      swapOptions={SWAP_OPTIONS}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
