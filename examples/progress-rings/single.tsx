"use client"

import { ProgressRings } from "@/components/opngw/progress-rings"

/** One headline goal as a large ring. */
export default function ProgressRingsSingle() {
  return (
    <ProgressRings
      className="w-full max-w-xs"
      title="Annual recurring revenue"
      variant="single"
      size={80}
      goals={[
        { key: "arr", label: "ARR", value: 4.6, target: 5, unit: "M USD" },
      ]}
    />
  )
}
