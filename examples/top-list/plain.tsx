"use client"

import { TopListCard } from "@/registry/opngw/top-list"

/** Rows without links or an aside figure. */
export default function TopListPlain() {
  const countries = [
    { key: "DE", value: 5120 },
    { key: "US", value: 2210 },
    { key: "FR", value: 940 },
    { key: "NL", value: 310 },
  ]
  return (
    <TopListCard
      className="w-full max-w-md"
      title="Countries"
      rows={countries.map((c) => ({
        key: c.key,
        label: c.key,
        value: c.value,
        display: c.value.toLocaleString("en"),
      }))}
    />
  )
}
