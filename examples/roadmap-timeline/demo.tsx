import { RoadmapTimeline } from "@/components/opngw/roadmap-timeline"
import { roadmap } from "@/examples/projects"

export default function RoadmapTimelineDemo() {
  return (
    <RoadmapTimeline
      items={roadmap}
      from="2026-10-01"
      to="2027-03-31"
      today="2026-12-05"
      className="w-full"
    />
  )
}
