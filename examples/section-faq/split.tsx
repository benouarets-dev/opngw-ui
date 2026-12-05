"use client"

import {
  SectionFaq,
  type SectionFaqProps,
} from "@/components/opngw/section-faq"
import { sample } from "@/examples/sections"

/** The FAQ section, split variant. */
export default function SectionFaqSplit() {
  return <SectionFaq {...sample<SectionFaqProps>("faq", "split")} />
}
