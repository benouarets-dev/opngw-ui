"use client"

import {
  SectionCta,
  type SectionCtaProps,
} from "@/components/opngw/section-cta"
import { sample } from "@/examples/sections"

/** The call to action section, newsletter variant. */
export default function SectionCtaNewsletter() {
  return <SectionCta {...sample<SectionCtaProps>("cta", "newsletter")} />
}
