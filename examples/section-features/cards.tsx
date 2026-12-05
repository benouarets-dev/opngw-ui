"use client"

import {
  SectionFeatures,
  type SectionFeaturesProps,
} from "@/components/opngw/section-features"
import { sample } from "@/examples/sections"

/** The features section, cards variant. */
export default function SectionFeaturesCards() {
  return (
    <SectionFeatures {...sample<SectionFeaturesProps>("features", "cards")} />
  )
}
