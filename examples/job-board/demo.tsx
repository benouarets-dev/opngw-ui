"use client"

import { JobBoard } from "@/components/opngw/job-board"
import { jobs, resources } from "@/examples/trades"

/** Drag jobs along the pipeline or use a card's `…` menu; switch to the list for status filters and paging. */
export default function JobBoardDemo() {
  return (
    <JobBoard
      jobs={jobs}
      resources={resources}
      onAdd={() => {}}
      onOpen={() => {}}
      className="h-[38rem] w-full"
    />
  )
}
