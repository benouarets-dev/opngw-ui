"use client"

import { SubscriptionList } from "@/components/opngw/subscription-list"
import {
  CURRENCY,
  LOCALE,
  SUBSCRIPTIONS,
  SWAP_OPTIONS,
} from "@/examples/commerce"

/** What a customer sees in their account; cancelling with "too much product" offers a skip instead. */
export default function SubscriptionListCustomer() {
  return (
    <SubscriptionList
      className="w-full max-w-xl"
      variant="customer"
      subscriptions={SUBSCRIPTIONS.slice(0, 3)}
      swapOptions={SWAP_OPTIONS}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
