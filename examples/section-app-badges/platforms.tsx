"use client"

import {
  SectionAppBadges,
  type SectionAppBadgesProps,
} from "@/components/opngw/section-app-badges"
import { sample } from "@/examples/sections"

/** The download section, desktop platforms variant. */
export default function SectionAppBadgesPlatforms() {
  return (
    <SectionAppBadges
      {...sample<SectionAppBadgesProps>("app-badges", "platforms")}
    />
  )
}
