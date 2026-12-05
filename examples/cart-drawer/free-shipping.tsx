"use client"

import { FreeShippingProgress } from "@/components/opngw/cart-drawer"
import { CURRENCY, LOCALE } from "@/examples/storefront"

/** The free-shipping progress bar on its own: below and above the threshold. */
export default function FreeShippingExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <FreeShippingProgress
        subtotal={6200}
        threshold={10000}
        locale={LOCALE}
        currency={CURRENCY}
      />
      <FreeShippingProgress
        subtotal={12400}
        threshold={10000}
        locale={LOCALE}
        currency={CURRENCY}
      />
    </div>
  )
}
