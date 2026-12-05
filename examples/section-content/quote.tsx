"use client"

import {
  SectionContent,
  type SectionContentProps,
} from "@/components/opngw/section-content"
import { sample } from "@/examples/sections"

/** The content section, pull quote variant. */
export default function SectionContentQuote() {
  return <SectionContent {...sample<SectionContentProps>("content", "quote")} />
}
