"use client"

import { TreemapCard } from "@/components/opngw/treemap-card"

import { buckets } from "../dashboards"

/** Storage by bucket, each rectangle sized by its share. */
export default function TreemapCardDemo() {
  return (
    <TreemapCard
      className="w-full max-w-2xl"
      title="Storage"
      description="450 GB in 7 buckets"
      data={buckets}
      formatValue={(v) => `${v} GB`}
    />
  )
}
