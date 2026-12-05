"use client"

import {
  SectionTimeline,
  type SectionTimelineProps,
} from "@/components/opngw/section-timeline"
import { sample } from "@/examples/sections"

/** The timeline and steps section, vertical variant. */
export default function SectionTimelineDemo() {
  return (
    <SectionTimeline
      {...sample<SectionTimelineProps>("timeline", "vertical")}
    />
  )
}
