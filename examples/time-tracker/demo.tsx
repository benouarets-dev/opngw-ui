"use client"

import { TimeTracker } from "@/components/opngw/time-tracker"
import { employees, jobs } from "@/examples/trades"

/** Clock in on a job; the timer runs, switch to travel or take a break, then clock out. */
export default function TimeTrackerDemo() {
  return (
    <TimeTracker
      employee={employees[0]!}
      jobs={jobs.filter(
        (j) => j.status === "in-progress" || j.status === "ordered"
      )}
      entries={[]}
      className="w-full max-w-lg"
    />
  )
}
