"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, icon grid variant. */
export default function SectionFeaturesDemo() {
  return (
    <SectionFeatures {...sample<SectionFeaturesProps>("features", "grid")} />
  )
}
