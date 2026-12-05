"use client"

import { OrderConfirmation } from "@/components/opngw/order-confirmation"
import {
  CONFIRMED_ORDER,
  COUNTRIES,
  CURRENCY,
  LOCALE,
} from "@/examples/storefront"

/** The thank-you page with the create-account prompt for a guest. */
export default function OrderConfirmationDemo() {
  return (
    <OrderConfirmation
      className="w-full"
      order={CONFIRMED_ORDER}
      onContinue={() => undefined}
      onTrack={() => undefined}
      onCreateAccount={() => undefined}
      countryName={(c) => COUNTRIES.find((x) => x.code === c)?.name ?? c}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
