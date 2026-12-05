import { HeartbeatTimeline } from "@/components/opngw/heartbeat-timeline"
import { NOW } from "@/examples/agents"
import {
  HEARTBEAT_FROM,
  HEARTBEAT_TO,
  HEARTBEATS,
} from "@/examples/agents-work"

/**
 * The last 24 hours of eight agents: one mark per wake-up coloured by its outcome, the "now"
 * line and the next scheduled wake-up as a hollow mark. Rivet stopped at its budget; Harbor
 * waits for an approval.
 */
export default function HeartbeatTimelineDemo() {
  return (
    <HeartbeatTimeline
      agents={HEARTBEATS}
      from={HEARTBEAT_FROM}
      to={HEARTBEAT_TO}
      now={NOW}
      className="w-full"
    />
  )
}
