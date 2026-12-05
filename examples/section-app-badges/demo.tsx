"use client"

import {
  SectionAppBadges,
  type SectionAppBadgesProps,
} from "@/components/opngw/section-app-badges"
import { sample } from "@/examples/sections"

/** The download section, centred variant. */
export default function SectionAppBadgesDemo() {
  return (
    <SectionAppBadges
      {...sample<SectionAppBadgesProps>("app-badges", "centered")}
    />
  )
}
