"use client"

import {
  SectionBanner,
  type SectionBannerProps,
} from "@/components/opngw/section-banner"
import { sample } from "@/examples/sections"

/** The announcement bar section, floating variant. */
export default function SectionBannerFloating() {
  return (
    // A transform keeps the fixed pill inside the preview.
    <div className="relative h-40 w-full [transform:translateZ(0)] overflow-hidden rounded-lg border">
      <SectionBanner {...sample<SectionBannerProps>("banner", "floating")} />
    </div>
  )
}
