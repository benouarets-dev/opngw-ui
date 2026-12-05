import { DispatchBoard } from "@/components/opngw/dispatch-board"
import { employees, jobs, TODAY } from "@/examples/trades"

/**
 * A new week before planning: only the people, no vans and no assignments yet, and every open job
 * waits in the unplanned list. Drag one onto a row to give it a slot.
 */
export default function DispatchBoardEmptyWeek() {
  return (
    <DispatchBoard
      resources={employees}
      assignments={[]}
      jobs={jobs}
      unplanned={jobs.filter((j) =>
        ["visit", "quote", "ordered", "in-progress"].includes(j.status)
      )}
      today={TODAY}
      weekends={false}
      className="h-[32rem] w-full"
    />
  )
}
