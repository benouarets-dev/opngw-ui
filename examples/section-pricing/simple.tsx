"use client"

import {
  SectionPricing,
  type SectionPricingProps,
} from "@/components/opngw/section-pricing"
import { sample } from "@/examples/sections"

/** The pricing section, single plan variant. */
export default function SectionPricingSimple() {
  return (
    <SectionPricing {...sample<SectionPricingProps>("pricing", "simple")} />
  )
}
