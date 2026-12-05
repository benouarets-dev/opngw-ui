"use client"

import {
  SectionContent,
  type SectionContentProps,
} from "@/components/opngw/section-content"
import { sample } from "@/examples/sections"

/** The content section, article variant. */
export default function SectionContentDemo() {
  return <SectionContent {...sample<SectionContentProps>("content", "prose")} />
}
