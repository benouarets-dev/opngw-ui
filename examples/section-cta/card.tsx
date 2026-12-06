"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, card variant: an inset monochrome card. */
export default function SectionCtaCard() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "card")} />
}
