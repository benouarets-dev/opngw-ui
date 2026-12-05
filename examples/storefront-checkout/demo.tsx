"use client"

import * as React from "react"

import { cartSubtotal } from "@/components/opngw/cart-drawer"
import type { AppliedCode } from "@/components/opngw/gift-card-input"
import { StorefrontCheckout } from "@/components/opngw/storefront-checkout"
import {
  AddressAutocompleteDemo,
  applyDemoCode,
  CART_LINES,
  COUNTRIES,
  CURRENCY,
  ExpressButtons,
  LOCALE,
  PAYMENT_OPTIONS,
  SHIPPING_RATES,
} from "@/examples/storefront"

/** The one-page checkout: express buttons, contact, delivery with address autocomplete ("har"), shipping, payment. Codes: WELCOME10, 6006123456789012. */
export default function StorefrontCheckoutDemo() {
  const [applied, setApplied] = React.useState<AppliedCode[]>([])
  const [done, setDone] = React.useState<string | null>(null)
  return (
    <div className="w-full">
      {done && (
        <p role="status" className="mb-4 rounded-lg bg-success/10 p-3 text-sm">
          {done}
        </p>
      )}
      <StorefrontCheckout
        brand="Northwind Goods"
        lines={CART_LINES}
        shippingRates={SHIPPING_RATES}
        paymentOptions={PAYMENT_OPTIONS}
        countries={COUNTRIES}
        express={<ExpressButtons />}
        addressAutocomplete={(p) => <AddressAutocompleteDemo {...p} />}
        applied={applied}
        onApplyCode={(code) => {
          const r = applyDemoCode(code, cartSubtotal(CART_LINES))
          if (r.ok) setApplied((a) => [...a, r.applied])
          return r
        }}
        onRemoveCode={(code) =>
          setApplied((a) => a.filter((x) => x.code !== code))
        }
        taxRate={0.08}
        onSubmit={async (data) => {
          await new Promise((r) => setTimeout(r, 500))
          setDone(`Order placed for ${data.email}`)
        }}
        footer="Refund policy · Shipping · Privacy policy · Terms of service"
        locale={LOCALE}
        currency={CURRENCY}
      />
    </div>
  )
}
