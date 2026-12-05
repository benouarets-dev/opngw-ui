"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, gradient card variant. */
export default function SectionCtaCard() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "card")} />
}
