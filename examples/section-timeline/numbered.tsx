"use client"

import {
  SectionTimeline,
  type SectionTimelineProps,
} from "@/components/opngw/section-timeline"
import { sample } from "@/examples/sections"

/** The timeline and steps section, numbered variant. */
export default function SectionTimelineNumbered() {
  return (
    <SectionTimeline
      {...sample<SectionTimelineProps>("timeline", "numbered")}
    />
  )
}
