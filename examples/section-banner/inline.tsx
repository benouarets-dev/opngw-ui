"use client"

import {
  SectionBanner,
  type SectionBannerProps,
} from "@/components/opngw/section-banner"
import { sample } from "@/examples/sections"

/** The announcement bar section, inline variant. */
export default function SectionBannerInline() {
  return <SectionBanner {...sample<SectionBannerProps>("banner", "inline")} />
}
