"use client"

import * as React from "react"

import { UserJourney } from "@/components/opngw/user-journey"

import { journeyPaths, queryAnalytics } from "../analytics"

const paths = journeyPaths(
  queryAnalytics({ range: "30d", filters: [], granularity: "day" }).visits
)

/** Where visitors go from their entry page over four steps; pick an entry page to follow it. */
export default function UserJourneyDemo() {
  const [page, setPage] = React.useState<string>()
  return (
    <div className="grid w-full gap-2">
      <UserJourney paths={paths} onSelect={setPage} />
      <p className="text-sm text-muted-foreground">
        Selected page: {page ?? "none"}
      </p>
    </div>
  )
}
