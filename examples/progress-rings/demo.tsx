"use client"

import { ProgressRings } from "@/components/opngw/progress-rings"

import { quarterGoals } from "../dashboards-pro"

/** A ring per quarterly goal; reached goals get a check. */
export default function ProgressRingsDemo() {
  return (
    <ProgressRings
      className="w-full max-w-2xl"
      title="Q4 goals"
      goals={quarterGoals}
    />
  )
}
