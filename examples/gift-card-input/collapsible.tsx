"use client"

import * as React from "react"

import {
  GiftCardInput,
  type AppliedCode,
} from "@/components/opngw/gift-card-input"
import { applyDemoCode } from "@/examples/storefront"

/** Collapsed behind a link, as in a cart drawer; German euros. */
export default function CollapsibleCode() {
  const [applied, setApplied] = React.useState<AppliedCode[]>([])
  return (
    <GiftCardInput
      variant="collapsible"
      className="w-full max-w-sm"
      applied={applied}
      onApply={(code) => {
        const r = applyDemoCode(code, 9000)
        if (r.ok) setApplied((a) => [...a, r.applied])
        return r
      }}
      onRemove={(code) => setApplied((a) => a.filter((x) => x.code !== code))}
      locale="de-DE"
      currency="EUR"
    />
  )
}
