"use client"

import { GoalsAndEvents } from "@/components/opngw/goals-and-events"

import { queryAnalytics } from "../analytics"

const data = queryAnalytics({ range: "30d", filters: [], granularity: "day" })

/** Goals with conversion rate and change; select an event goal to see its properties. */
export default function GoalsAndEventsDemo() {
  return (
    <GoalsAndEvents
      className="w-full"
      goals={data.goals}
      totalVisitors={data.totalVisitors}
      properties={data.properties}
    />
  )
}
