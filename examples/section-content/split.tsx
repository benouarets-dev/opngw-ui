"use client"

import {
  SectionContent,
  type SectionContentProps,
} from "@/components/opngw/section-content"
import { sample } from "@/examples/sections"

/** The content section, split variant. */
export default function SectionContentSplit() {
  return <SectionContent {...sample<SectionContentProps>("content", "split")} />
}
