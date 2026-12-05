"use client"

import {
  SectionContent,
  type SectionContentProps,
} from "@/components/opngw/section-content"
import { sample } from "@/examples/sections"

/** The content section, two columns variant. */
export default function SectionContentColumns() {
  return (
    <SectionContent {...sample<SectionContentProps>("content", "columns")} />
  )
}
