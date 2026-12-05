"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, tabs variant. */
export default function SectionFeaturesTabs() {
  return (
    <SectionFeatures {...sample<SectionFeaturesProps>("features", "tabs")} />
  )
}
