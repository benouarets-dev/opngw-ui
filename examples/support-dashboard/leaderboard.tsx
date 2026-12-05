"use client"

import { AgentLeaderboard } from "@/components/opngw/support-dashboard"
import { LEADERBOARD } from "@/examples/support"

/** The leaderboard alone; click a header to sort. */
export default function LeaderboardExample() {
  return <AgentLeaderboard agents={LEADERBOARD} className="w-full" />
}
