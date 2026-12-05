"use client"

import {
  DEFAULT_DISCOUNT,
  DiscountBuilder,
} from "@/components/opngw/discount-builder"
import { CATALOG, CURRENCY, LOCALE, SEGMENTS, TODAY } from "@/examples/commerce"

/** An automatic "buy 2, get 1 free" for VIP customers that starts next month (Scheduled). */
export default function DiscountBuilderBxgy() {
  return (
    <DiscountBuilder
      className="w-full"
      defaultValue={{
        ...DEFAULT_DISCOUNT,
        method: "automatic",
        code: "3 for 2 on mugs",
        type: "bxgy",
        appliesTo: "products",
        targets: ["p4"],
        eligibility: "segments",
        segments: ["vip"],
        startsAt: "2026-12-01",
      }}
      products={CATALOG.map((p) => ({ id: p.id, label: p.name }))}
      segments={SEGMENTS}
      today={TODAY}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
