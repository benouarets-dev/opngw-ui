"use client"

import { PricingMatrix } from "@/components/opngw/pricing-matrix"

import { comparison, plans } from "../page-kit"

/** The comparison matrix with prices, a yearly switch and "only differences". */
export default function PricingMatrixDemo() {
  return (
    <PricingMatrix
      className="w-full"
      plans={plans}
      groups={comparison}
      current="hobby"
      showDifferencesToggle
    />
  )
}
