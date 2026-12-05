"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, banner variant. */
export default function SectionCtaDemo() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "banner")} />
}
