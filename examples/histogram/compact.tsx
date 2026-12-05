"use client"

import { Histogram } from "@/components/opngw/histogram"

/** A small histogram of session lengths without reference lines, in a narrow card. */
export default function HistogramCompact() {
  const values = Array.from({ length: 200 }, (_, i) =>
    Math.round(Math.abs(Math.sin(i * 7.1)) * 12 + (i % 5))
  )
  return (
    <Histogram
      className="w-full max-w-sm"
      title="Session length"
      description="Minutes"
      height={160}
      bins={8}
      showMean={false}
      showMedian={false}
      values={values}
    />
  )
}
