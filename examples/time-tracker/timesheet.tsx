"use client"

import * as React from "react"

import { Timesheet } from "@/components/opngw/time-tracker"
import { employees, jobs, timeEntries, WEEK } from "@/examples/trades"

/** A week per employee with overtime against the daily target; submit, approve and export. */
export default function TimesheetDemo() {
  const [exported, setExported] = React.useState("")
  return (
    <div className="grid w-full gap-2">
      <Timesheet
        employees={employees}
        entries={timeEntries}
        jobs={jobs}
        defaultStart={WEEK}
        onExport={({ employee, rows }) =>
          setExported(`Exported ${rows.length} days of ${employee.name}`)
        }
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {exported}
      </p>
    </div>
  )
}
