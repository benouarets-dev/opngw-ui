"use client"

import * as React from "react"

import type { AgentSummary } from "@/components/opngw/agent-avatar"
import { AgentCard } from "@/components/opngw/agent-card"
import { MockLink } from "@/blocks/mock"
import { AGENTS, NOW } from "@/examples/agents"

/** Three agents with pause and resume: working, waiting for an approval, and paused. */
export default function AgentCardDemo() {
  const [agents, setAgents] = React.useState<AgentSummary[]>(() =>
    ["atlas", "ledger", "echo"].map((id) => AGENTS.find((a) => a.id === id)!)
  )
  const set = (id: string, status: AgentSummary["status"]) =>
    setAgents((list) => list.map((a) => (a.id === id ? { ...a, status } : a)))
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
      {agents.map((a) => (
        <AgentCard
          key={a.id}
          agent={a}
          now={NOW}
          linkAs={MockLink}
          onPause={(id) => set(id, "paused")}
          onResume={(id) => set(id, "idle")}
        />
      ))}
    </div>
  )
}
