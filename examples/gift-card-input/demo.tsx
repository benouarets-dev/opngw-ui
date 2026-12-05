"use client"

import * as React from "react"

import {
  GiftCardInput,
  type AppliedCode,
} from "@/components/opngw/gift-card-input"
import { applyDemoCode, CURRENCY, LOCALE } from "@/examples/storefront"

/** Discount codes and gift cards: try WELCOME10, SAVE5, 6006 1234 5678 9012 or anything else. */
export default function GiftCardInputDemo() {
  const [applied, setApplied] = React.useState<AppliedCode[]>([])
  return (
    <GiftCardInput
      className="w-full max-w-sm"
      applied={applied}
      onApply={async (code) => {
        await new Promise((r) => setTimeout(r, 300))
        const r = applyDemoCode(code, 14000)
        if (r.ok) setApplied((a) => [...a, r.applied])
        return r
      }}
      onRemove={(code) => setApplied((a) => a.filter((x) => x.code !== code))}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
