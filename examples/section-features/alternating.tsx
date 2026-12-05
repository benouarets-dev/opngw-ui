"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, alternating rows variant. */
export default function SectionFeaturesAlternating() {
  return (
    <SectionFeatures
      {...sample<SectionFeaturesProps>("features", "alternating")}
    />
  )
}
