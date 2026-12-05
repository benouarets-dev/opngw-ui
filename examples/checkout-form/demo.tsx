"use client"

import { CheckoutForm } from "@/components/opngw/checkout-form"
import { done } from "@/examples/use-cases"

/** A first-time checkout with the country preset. */
export default function CheckoutFormDemo() {
  return (
    <CheckoutForm
      placeOrder={done}
      defaults={{ country: "Germany" }}
      className="w-full max-w-lg"
    />
  )
}
