"use client"

import {
  SectionLogoCloud,
  type SectionLogoCloudProps,
} from "@/components/opngw/section-logo-cloud"
import { sample } from "@/examples/sections"

/** The logo cloud section, split variant. */
export default function SectionLogoCloudSplit() {
  return (
    <SectionLogoCloud
      {...sample<SectionLogoCloudProps>("logo-cloud", "split")}
    />
  )
}
