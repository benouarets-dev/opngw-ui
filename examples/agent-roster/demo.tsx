"use client"

import * as React from "react"

import type { AgentSummary } from "@/components/opngw/agent-avatar"
import { AgentRoster } from "@/components/opngw/agent-roster"
import { MockLink } from "@/blocks/mock"
import { AGENTS, NOW } from "@/examples/agents"

/** All twelve agents: search, filter by state, select several and pause or resume them. */
export default function AgentRosterDemo() {
  const [agents, setAgents] = React.useState<AgentSummary[]>(AGENTS)
  const set = (ids: string[], status: AgentSummary["status"]) =>
    setAgents((list) =>
      list.map((a) =>
        ids.includes(a.id) ? { ...a, status, error: undefined } : a
      )
    )
  return (
    <AgentRoster
      agents={agents}
      now={NOW}
      linkAs={MockLink}
      onPause={(ids) => set(ids, "paused")}
      onResume={(ids) => set(ids, "idle")}
      className="w-full"
    />
  )
}
