"use client"

import {
  SectionAppBadges,
  type SectionAppBadgesProps,
} from "@/components/opngw/section-app-badges"
import { sample } from "@/examples/sections"

/** The download section, card variant. */
export default function SectionAppBadgesCard() {
  return (
    <SectionAppBadges
      {...sample<SectionAppBadgesProps>("app-badges", "card")}
    />
  )
}
