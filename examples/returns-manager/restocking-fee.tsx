"use client"

import { ReturnsManager } from "@/components/opngw/returns-manager"
import { CURRENCY, LOCALE, RETURNS } from "@/examples/commerce"

/** A 15 % restocking fee on opened items: inspect the sneaker as "Opened" to see it deducted. */
export default function ReturnsManagerFee() {
  return (
    <ReturnsManager
      className="w-full"
      returns={RETURNS}
      defaultSelected="rma3"
      restockingFeePercent={15}
      locale={LOCALE}
      currency={CURRENCY}
    />
  )
}
