"use client"

import {
  SectionPricing,
  type SectionPricingProps,
} from "@/components/opngw/section-pricing"
import { sample } from "@/examples/sections"

/** The pricing section, cards variant. */
export default function SectionPricingDemo() {
  return <SectionPricing {...sample<SectionPricingProps>("pricing", "cards")} />
}
