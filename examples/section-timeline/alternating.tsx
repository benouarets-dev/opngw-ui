"use client"

import {
  SectionTimeline,
  type SectionTimelineProps,
} from "@/components/opngw/section-timeline"
import { sample } from "@/examples/sections"

/** The timeline and steps section, alternating variant. */
export default function SectionTimelineAlternating() {
  return (
    <SectionTimeline
      {...sample<SectionTimelineProps>("timeline", "alternating")}
    />
  )
}
