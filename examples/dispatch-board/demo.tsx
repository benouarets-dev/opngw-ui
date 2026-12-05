"use client"

import * as React from "react"

import { DispatchBoard } from "@/components/opngw/dispatch-board"
import {
  absences,
  assignments,
  jobs,
  resources,
  TODAY,
} from "@/examples/trades"

const planned = new Set(assignments.map((a) => a.jobId))
const unplanned = jobs.filter(
  (j) => !planned.has(j.id) && ["visit", "quote", "ordered"].includes(j.status)
)

/**
 * Drag bars in time or onto another person, drag the right edge to resize, drag unplanned jobs
 * onto a row. Deniz has two jobs at once on Tuesday; Lena is on vacation on Thursday.
 */
export default function DispatchBoardDemo() {
  const [log, setLog] = React.useState("")
  return (
    <div className="grid w-full gap-2">
      <DispatchBoard
        resources={resources}
        assignments={assignments}
        absences={absences}
        jobs={jobs}
        unplanned={unplanned}
        today={TODAY}
        onAssignmentChange={(next, _prev, conflicts) =>
          setLog(
            `${next.title}: ${next.start.replace("T", " ")}–${next.end.slice(11)}${conflicts.length ? " (conflict)" : ""}`
          )
        }
        onAssign={(a) => setLog(`Planned ${a.title}`)}
        className="h-[40rem]"
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {log}
      </p>
    </div>
  )
}
