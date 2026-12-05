"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, split with image variant. */
export default function SectionCtaSplit() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "split")} />
}
