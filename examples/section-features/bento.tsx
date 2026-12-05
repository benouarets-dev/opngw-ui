"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, bento grid variant. */
export default function SectionFeaturesBento() {
  return (
    <SectionFeatures {...sample<SectionFeaturesProps>("features", "bento")} />
  )
}
