"use client"

import { TeamPresence } from "@/components/opngw/agent-workspace"
import { TEAM } from "@/examples/support"

/** The team as a table with load per channel. */
export default function TeamTable() {
  return <TeamPresence agents={TEAM} defaultView="table" className="w-full" />
}
