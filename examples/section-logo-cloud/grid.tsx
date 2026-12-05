"use client"

import {
  SectionLogoCloud,
  type SectionLogoCloudProps,
} from "@/components/opngw/section-logo-cloud"
import { sample } from "@/examples/sections"

/** The logo cloud section, grid variant. */
export default function SectionLogoCloudGrid() {
  return (
    <SectionLogoCloud
      {...sample<SectionLogoCloudProps>("logo-cloud", "grid")}
    />
  )
}
