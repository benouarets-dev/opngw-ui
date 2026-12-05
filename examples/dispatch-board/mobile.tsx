"use client"

import { DispatchBoard } from "@/components/opngw/dispatch-board"
import {
  absences,
  assignments,
  jobs,
  resources,
  TODAY,
} from "@/examples/trades"

/**
 * Below a container width of 36rem the timeline turns into one day at a time: pick a day in the
 * strip, and every person and van is a row with that day's jobs, absences and conflicts. Plan
 * unplanned jobs with their Plan button; the timeline with dragging comes back on wider screens.
 */
export default function DispatchBoardMobile() {
  return (
    <DispatchBoard
      resources={resources}
      assignments={assignments}
      absences={absences}
      jobs={jobs}
      today={TODAY}
      defaultZoom="week"
      onAssignmentOpen={() => {}}
      className="w-full max-w-sm"
    />
  )
}
