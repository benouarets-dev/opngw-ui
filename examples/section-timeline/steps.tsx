"use client"

import {
  SectionTimeline,
  type SectionTimelineProps,
} from "@/components/opngw/section-timeline"
import { sample } from "@/examples/sections"

/** The timeline and steps section, steps variant. */
export default function SectionTimelineSteps() {
  return (
    <SectionTimeline {...sample<SectionTimelineProps>("timeline", "steps")} />
  )
}
