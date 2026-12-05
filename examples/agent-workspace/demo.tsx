"use client"

import * as React from "react"

import {
  AgentCapacity,
  AgentStatusMenu,
  QueueCounts,
  TeamPresence,
} from "@/components/opngw/agent-workspace"
import { QUEUES, TEAM } from "@/examples/support"

/**
 * The agent's bar (status menu and capacity), the queues to pick from and the team's presence
 * and workload.
 */
export default function AgentWorkspaceDemo() {
  const [queue, setQueue] = React.useState("q2")
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-3">
        <AgentStatusMenu name="Mia Hoffmann" email="mia@northwind.example" />
        <AgentCapacity layout="inline" load={TEAM[0].load} />
      </div>
      <QueueCounts queues={QUEUES} selected={queue} onSelect={setQueue} />
      <TeamPresence agents={TEAM} />
    </div>
  )
}
