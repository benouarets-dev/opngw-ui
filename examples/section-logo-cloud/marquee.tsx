"use client"

import {
  SectionLogoCloud,
  type SectionLogoCloudProps,
} from "@/components/opngw/section-logo-cloud"
import { sample } from "@/examples/sections"

/** The logo cloud section, marquee variant. */
export default function SectionLogoCloudMarquee() {
  return (
    <SectionLogoCloud
      {...sample<SectionLogoCloudProps>("logo-cloud", "marquee")}
    />
  )
}
