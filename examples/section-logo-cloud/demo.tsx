"use client"

import {
  SectionLogoCloud,
  type SectionLogoCloudProps,
} from "@/components/opngw/section-logo-cloud"
import { sample } from "@/examples/sections"

/** The logo cloud section, row variant. */
export default function SectionLogoCloudDemo() {
  return (
    <SectionLogoCloud {...sample<SectionLogoCloudProps>("logo-cloud", "row")} />
  )
}
