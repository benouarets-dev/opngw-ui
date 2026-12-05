"use client"

import {
  SectionTimeline,
  type SectionTimelineProps,
} from "@/components/opngw/section-timeline"
import { sample } from "@/examples/sections"

/** The timeline and steps section, horizontal variant. */
export default function SectionTimelineHorizontal() {
  return (
    <SectionTimeline
      {...sample<SectionTimelineProps>("timeline", "horizontal")}
    />
  )
}
