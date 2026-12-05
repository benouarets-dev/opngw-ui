"use client"

import { DistributionBar } from "@/components/opngw/distribution-bar"

import { compact, statusClasses } from "../dashboards"

/** Requests split by status class, with a tooltip per segment and a legend. */
export default function DistributionBarDemo() {
  return (
    <DistributionBar
      className="w-full max-w-md"
      label="Status codes"
      segments={statusClasses}
      formatValue={(v) => compact.format(v)}
    />
  )
}
