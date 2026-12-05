"use client"

import { ProgressRings } from "@/components/opngw/progress-rings"

/** Concentric activity rings with an overrun lap on the first goal. */
export default function ProgressRingsNested() {
  return (
    <ProgressRings
      className="w-full max-w-lg"
      title="This week"
      variant="nested"
      goals={[
        { key: "deploys", label: "Deploys", value: 46, target: 40 },
        { key: "reviews", label: "Reviews", value: 31, target: 50 },
        { key: "incidents", label: "Incidents closed", value: 7, target: 10 },
      ]}
    />
  )
}
