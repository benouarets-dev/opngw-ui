"use client"

import {
  SectionPricing,
  type SectionPricingProps,
} from "@/components/opngw/section-pricing"
import { sample } from "@/examples/sections"

/** The pricing section, with comparison variant. */
export default function SectionPricingComparison() {
  return (
    <SectionPricing {...sample<SectionPricingProps>("pricing", "comparison")} />
  )
}
