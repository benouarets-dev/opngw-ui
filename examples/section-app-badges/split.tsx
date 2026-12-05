"use client"

import {
  SectionAppBadges,
  type SectionAppBadgesProps,
} from "@/components/opngw/section-app-badges"
import { sample } from "@/examples/sections"

/** The download section, split with screenshot variant. */
export default function SectionAppBadgesSplit() {
  return (
    <SectionAppBadges
      {...sample<SectionAppBadgesProps>("app-badges", "split")}
    />
  )
}
