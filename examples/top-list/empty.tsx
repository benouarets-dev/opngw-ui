"use client"

import { TopListCard } from "@/registry/opngw/top-list"

/** No rows: the card shows `empty`; while the rows load it shows skeleton rows. */
export default function TopListEmpty() {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <TopListCard
        title="Busiest routes"
        rows={[]}
        empty="No requests in this period."
      />
      <TopListCard title="Busiest routes" rows={[]} loading />
    </div>
  )
}
