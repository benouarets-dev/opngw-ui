"use client"

import {
  SectionFaq,
  type SectionFaqProps,
} from "@/components/opngw/section-faq"
import { sample } from "@/examples/sections"

/** The FAQ section, two columns variant. */
export default function SectionFaqTwoColumn() {
  return <SectionFaq {...sample<SectionFaqProps>("faq", "two-column")} />
}
