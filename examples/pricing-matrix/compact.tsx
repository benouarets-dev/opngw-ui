"use client"

import { PricingMatrix } from "@/components/opngw/pricing-matrix"

import { comparison, plans } from "../page-kit"

/** `variant="compact"` for a settings page: no prices, the current plan marked. */
export default function PricingMatrixCompact() {
  return (
    <PricingMatrix
      className="w-full"
      variant="compact"
      stickyHeader={false}
      plans={plans}
      groups={comparison.slice(1)}
      current="pro"
    />
  )
}
