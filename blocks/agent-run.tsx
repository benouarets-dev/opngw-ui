"use client"

import { Breadcrumbs } from "@/components/opngw/breadcrumbs"
import { RunTranscript } from "@/components/opngw/run-transcript"
import { AgentsFrame } from "@/examples/agents"
import { RUN_PIXEL } from "@/examples/agents-runs"

import { MockLink } from "./mock"

/**
 * One run of an agent: the transcript with messages, collapsed thinking, the plan and every
 * tool call with its arguments and result, and the trace as a span waterfall in the second tab.
 */
export default function AgentRunBlock() {
  return (
    <AgentsFrame current="Dashboard">
      <Breadcrumbs
        items={[
          { label: "Agents", href: "/agents" },
          { label: "Pixel", href: "/agents/pixel" },
          { label: "Run" },
        ]}
        linkAs={MockLink}
      />
      <RunTranscript run={RUN_PIXEL} linkAs={MockLink} className="min-w-0" />
    </AgentsFrame>
  )
}
