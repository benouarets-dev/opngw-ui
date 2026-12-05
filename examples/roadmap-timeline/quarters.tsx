import { RoadmapTimeline } from "@/components/opngw/roadmap-timeline"
import { roadmap } from "@/examples/projects"

/** By quarter, without the child rows. */
export default function RoadmapTimelineQuarters() {
  return (
    <RoadmapTimeline
      items={roadmap.map((item) => ({ ...item, children: undefined }))}
      unit="quarter"
      today="2026-12-05"
      className="w-full"
    />
  )
}
