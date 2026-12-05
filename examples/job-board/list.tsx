"use client"

import { JobBoard } from "@/components/opngw/job-board"
import { jobs, resources } from "@/examples/trades"

/** The list view with German status names passed through the labels. */
export default function JobBoardList() {
  return (
    <JobBoard
      jobs={jobs}
      resources={resources}
      defaultView="list"
      pageSize={8}
      labels={{
        card: {
          status: {
            inquiry: "Anfrage",
            visit: "Besichtigung",
            quote: "Angebot",
            ordered: "Beauftragt",
            "in-progress": "In Arbeit",
            acceptance: "Abnahme",
            invoiced: "Abgerechnet",
          },
        },
      }}
      className="w-full"
    />
  )
}
