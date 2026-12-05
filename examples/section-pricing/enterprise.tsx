"use client"

import {
  SectionPricing,
  type SectionPricingProps,
} from "@/components/opngw/section-pricing"
import { sample } from "@/examples/sections"

/** The pricing section, with enterprise CTA variant. */
export default function SectionPricingEnterprise() {
  return (
    <SectionPricing {...sample<SectionPricingProps>("pricing", "enterprise")} />
  )
}
