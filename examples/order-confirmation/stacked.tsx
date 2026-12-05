"use client"

import { OrderConfirmation } from "@/components/opngw/order-confirmation"
import { CONFIRMED_ORDER, DEMO_ADDRESS } from "@/examples/storefront"

/** Stacked, items first, with a separate billing address, in British English. */
export default function StackedConfirmation() {
  return (
    <OrderConfirmation
      className="w-full max-w-2xl"
      variant="stacked"
      order={{
        ...CONFIRMED_ORDER,
        billingAddress: {
          ...DEMO_ADDRESS,
          company: "Lind Studio",
          address1: "300 Mission Street",
          address2: undefined,
        },
      }}
      onContinue={() => undefined}
      locale="en-GB"
      currency="GBP"
    />
  )
}
