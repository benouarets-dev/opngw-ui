"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, simple variant. */
export default function SectionCtaSimple() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "simple")} />
}
