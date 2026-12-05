"use client"

import * as React from "react"

import { StorefrontCheckout } from "@/components/opngw/storefront-checkout"
import {
  CART_LINES,
  COUNTRIES,
  CURRENCY,
  DEMO_ADDRESS,
  ExpressButtons,
  LOCALE,
  PAYMENT_OPTIONS,
  SHIPPING_RATES,
} from "@/examples/storefront"

/** Information → Shipping → Payment with a breadcrumb, review rows and Change links; prefilled. */
export default function MultiStepCheckout() {
  const [done, setDone] = React.useState(false)
  return done ? (
    <p role="status" className="rounded-lg bg-success/10 p-4 text-sm">
      Order placed.
    </p>
  ) : (
    <StorefrontCheckout
      className="w-full"
      variant="multi-step"
      lines={CART_LINES}
      shippingRates={SHIPPING_RATES}
      paymentOptions={PAYMENT_OPTIONS}
      countries={COUNTRIES}
      express={<ExpressButtons />}
      defaultValues={{ email: "avery@lind.example", shipping: DEMO_ADDRESS }}
      onSubmit={() => setDone(true)}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
