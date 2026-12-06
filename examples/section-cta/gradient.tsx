"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/**
 * The call to action section, card variant with the opt-in `gradient` of the series colours
 * (the default card is monochrome).
 */
export default function SectionCtaGradient() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "card")} gradient />
}
