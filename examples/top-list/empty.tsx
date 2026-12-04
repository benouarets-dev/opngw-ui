"use client"

import { TopListCard } from "@/registry/opngw/top-list"

/** No rows: the card shows `empty`. */
export default function TopListEmpty() {
  return (
    <TopListCard
      className="w-full max-w-md"
      title="Busiest routes"
      rows={[]}
      empty="No requests in this period."
    />
  )
}
