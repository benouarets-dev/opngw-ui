"use client"

import {
  SectionLogoCloud,
  type SectionLogoCloudProps,
} from "@/components/opngw/section-logo-cloud"
import { sample } from "@/examples/sections"

/** The logo cloud section, cards variant. */
export default function SectionLogoCloudCards() {
  return (
    <SectionLogoCloud
      {...sample<SectionLogoCloudProps>("logo-cloud", "cards")}
    />
  )
}
