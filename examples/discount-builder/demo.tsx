"use client"

import { toast } from "sonner"

import { DiscountBuilder } from "@/components/opngw/discount-builder"
import {
  CATALOG,
  COLLECTIONS,
  CURRENCY,
  LOCALE,
  SEGMENTS,
  TODAY,
} from "@/examples/commerce"

let seed = 7
const seeded = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

/** A code discount: switch the type, pick collections, set a minimum, limits and dates, generate bulk codes; the summary follows along. */
export default function DiscountBuilderDemo() {
  return (
    <DiscountBuilder
      className="w-full"
      defaultValue={{
        method: "code",
        code: "AUTUMN15",
        type: "percentage",
        value: 15,
        appliesTo: "collections",
        targets: ["apparel"],
        minimum: "amount",
        minimumValue: 5000,
        buyQuantity: 2,
        getQuantity: 1,
        getPercent: 100,
        shippingCap: null,
        eligibility: "all",
        segments: [],
        usageLimit: 500,
        oncePerCustomer: true,
        combinesWithOrder: false,
        combinesWithProduct: false,
        combinesWithShipping: true,
        startsAt: "2026-11-01",
        endsAt: "2026-11-30",
      }}
      collections={COLLECTIONS.map((c) => ({ id: c.id, label: c.name }))}
      products={CATALOG.map((p) => ({ id: p.id, label: p.name }))}
      segments={SEGMENTS}
      today={TODAY}
      random={seeded}
      onSave={(d) => toast(`Saved ${d.code}`)}
      onDiscard={() => toast("Discarded")}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
