"use client"

import {
  SectionContent,
  type SectionContentProps,
} from "@/components/opngw/section-content"
import { sample } from "@/examples/sections"

/** The content section, with image variant. */
export default function SectionContentImage() {
  return <SectionContent {...sample<SectionContentProps>("content", "image")} />
}
