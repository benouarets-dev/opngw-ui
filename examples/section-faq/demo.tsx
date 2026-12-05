"use client"

import {
  SectionFaq,
  type SectionFaqProps,
} from "@/components/opngw/section-faq"
import { sample } from "@/examples/sections"

/** The FAQ section, accordion variant. */
export default function SectionFaqDemo() {
  return <SectionFaq {...sample<SectionFaqProps>("faq", "accordion")} />
}
