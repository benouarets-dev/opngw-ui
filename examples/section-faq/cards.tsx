"use client"

import {
  SectionFaq,
  type SectionFaqProps,
} from "@/components/opngw/section-faq"
import { sample } from "@/examples/sections"

/** The FAQ section, cards variant. */
export default function SectionFaqCards() {
  return <SectionFaq {...sample<SectionFaqProps>("faq", "cards")} />
}
