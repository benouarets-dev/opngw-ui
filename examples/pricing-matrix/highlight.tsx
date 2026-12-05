"use client"

import { PricingMatrix } from "@/components/opngw/pricing-matrix"

import { comparison, plans } from "../page-kit"

/** Enterprise highlighted instead of the badge plan, yearly prices by default. */
export default function PricingMatrixHighlight() {
  return (
    <PricingMatrix
      className="w-full"
      plans={plans}
      groups={comparison}
      highlight="enterprise"
      defaultInterval="yearly"
    />
  )
}
