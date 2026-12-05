"use client"

import {
  SectionBanner,
  type SectionBannerProps,
} from "@/components/opngw/section-banner"
import { sample } from "@/examples/sections"

/** The announcement bar section, bar variant. */
export default function SectionBannerDemo() {
  return <SectionBanner {...sample<SectionBannerProps>("banner", "bar")} />
}
