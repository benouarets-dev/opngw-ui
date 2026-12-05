"use client"

import {
  SectionBanner,
  type SectionBannerProps,
} from "@/components/opngw/section-banner"
import { sample } from "@/examples/sections"

/** The announcement bar section, gradient variant. */
export default function SectionBannerGradient() {
  return <SectionBanner {...sample<SectionBannerProps>("banner", "gradient")} />
}
