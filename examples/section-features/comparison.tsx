"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, comparison variant. */
export default function SectionFeaturesComparison() {
  return (
    <SectionFeatures
      {...sample<SectionFeaturesProps>("features", "comparison")}
    />
  )
}
