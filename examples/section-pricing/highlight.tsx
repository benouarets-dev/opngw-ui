"use client"

import {
  SectionPricing,
  type SectionPricingProps,
} from "@/components/opngw/section-pricing"
import { sample } from "@/examples/sections"

/** The pricing section, highlighted plan variant. */
export default function SectionPricingHighlight() {
  return (
    <SectionPricing {...sample<SectionPricingProps>("pricing", "highlight")} />
  )
}
