"use client"

import {
  DEFAULT_DISCOUNT,
  DiscountBuilder,
} from "@/components/opngw/discount-builder"

/** Free shipping above €40 for rates up to €10, in euros and German number format. */
export default function DiscountBuilderShipping() {
  return (
    <DiscountBuilder
      className="w-full"
      defaultValue={{
        ...DEFAULT_DISCOUNT,
        code: "VERSANDFREI",
        type: "free_shipping",
        shippingCap: 1000,
        minimum: "amount",
        minimumValue: 4000,
        startsAt: "2026-11-01",
      }}
      today="2026-11-20"
      locale="de-DE"
      currency="EUR"
    />
  )
}
