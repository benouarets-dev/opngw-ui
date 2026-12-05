"use client"

import * as React from "react"

import { AgentTaskBoard } from "@/components/opngw/agent-task-board"
import { who } from "@/examples/agents"
import { AGENT_TASKS, TASK_COLUMNS } from "@/examples/agents-work"

const TEAM = ["forge", "pixel", "rivet", "sentinel", "harbor"]

/**
 * One team's board: only the engineering agents as filter chips, Pixel selected at first, and
 * every move reported (here to a status line, in an app to a Server Action).
 */
export default function AgentTaskBoardTeam() {
  const [last, setLast] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-2">
      <AgentTaskBoard
        columns={TASK_COLUMNS.filter((c) => c.id !== "backlog")}
        tasks={AGENT_TASKS.filter(
          (t) => t.assignee && TEAM.includes(t.assignee.id)
        )}
        agents={TEAM.map(who)}
        defaultAssignee="pixel"
        onMove={({ taskId, columnId, index }) =>
          setLast(`${taskId} → ${columnId}, position ${index + 1}`)
        }
        onAdd={() => {}}
        className="h-[34rem]"
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {last || "Move a card to see the reported move."}
      </p>
    </div>
  )
}
