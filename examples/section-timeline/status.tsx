"use client"

import { SectionTimeline } from "@/components/opngw/section-timeline"

/**
 * The timeline section as a roadmap: every item has a `status` (`done`, `current`, `planned`),
 * shown by its dot and a visible label from `labels` (`SECTION_TIMELINE_LABELS`).
 */
export default function SectionTimelineStatus() {
  return (
    <SectionTimeline
      eyebrow="Roadmap"
      title="Where Relay is heading"
      items={[
        {
          date: "Q1 2026",
          title: "Branches and retries",
          description:
            "Conditional paths and automatic retries for every step.",
          status: "done",
        },
        {
          date: "Q2 2026",
          title: "Run inspector",
          description: "Step through a past run with its inputs and outputs.",
          status: "done",
        },
        {
          date: "Q3 2026",
          title: "EU data residency",
          description: "Pick Frankfurt or Paris for every workspace.",
          status: "current",
        },
        {
          date: "Q4 2026",
          title: "Self-hosted runners",
          description: "Run steps inside your own network.",
          status: "planned",
        },
      ]}
    />
  )
}
