"use client"

import { SegmentedControl } from "@/components/opngw/segmented-control"
import { periodSegments, viewSegments } from "@/examples/standard"

/** Labels, icons with labels and icons only. */
export default function SegmentedControlDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SegmentedControl aria-label="Period" segments={periodSegments} />
      <SegmentedControl aria-label="View" segments={viewSegments} />
      <SegmentedControl aria-label="View" segments={viewSegments} iconOnly />
    </div>
  )
}
