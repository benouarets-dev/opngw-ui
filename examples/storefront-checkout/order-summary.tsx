"use client"

import * as React from "react"

import { cartSubtotal } from "@/components/opngw/cart-drawer"
import type { AppliedCode } from "@/components/opngw/gift-card-input"
import { OrderSummary } from "@/components/opngw/storefront-checkout"
import { applyDemoCode, CART_LINES } from "@/examples/storefront"

/** The order summary alone, in euros with 19% VAT and a gift card applied. */
export default function OrderSummaryExample() {
  const [applied, setApplied] = React.useState<AppliedCode[]>([
    {
      code: "6006 1234 5678 9012",
      kind: "gift-card",
      amount: 2500,
      balance: 0,
    },
  ])
  return (
    <OrderSummary
      className="w-full max-w-sm"
      collapsible={false}
      lines={CART_LINES}
      applied={applied}
      onApplyCode={(code) => {
        const r = applyDemoCode(code, cartSubtotal(CART_LINES))
        if (r.ok) setApplied((a) => [...a, r.applied])
        return r
      }}
      onRemoveCode={(code) =>
        setApplied((a) => a.filter((x) => x.code !== code))
      }
      shipping={490}
      taxRate={0.19}
      locale="de-DE"
      currency="EUR"
    />
  )
}
