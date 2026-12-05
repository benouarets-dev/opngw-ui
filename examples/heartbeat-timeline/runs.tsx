"use client"

import * as React from "react"

import {
  HeartbeatTimeline,
  type HeartbeatRun,
} from "@/components/opngw/heartbeat-timeline"
import { NOW } from "@/examples/agents"
import {
  HEARTBEAT_FROM,
  HEARTBEAT_TO,
  HEARTBEATS,
} from "@/examples/agents-work"

/**
 * The engineering team, opened on the runs list (what each run did, outcome, duration, cost).
 * On the timeline tab, activating a mark reports the run.
 */
export default function HeartbeatTimelineRuns() {
  const [run, setRun] = React.useState<HeartbeatRun | undefined>()
  return (
    <div className="flex w-full flex-col gap-3">
      <HeartbeatTimeline
        agents={HEARTBEATS.filter((h) =>
          ["forge", "pixel", "rivet", "sentinel"].includes(h.agent.id)
        )}
        from={HEARTBEAT_FROM}
        to={HEARTBEAT_TO}
        now={NOW}
        defaultView="runs"
        onRunSelect={setRun}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {run ? `Selected run: ${run.summary}` : "No run selected."}
      </p>
    </div>
  )
}
