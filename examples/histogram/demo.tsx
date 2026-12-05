"use client"

import { Histogram } from "@/components/opngw/histogram"

import { orderValues } from "../dashboards-pro"

/** Order values in bins with median and mean; switch the bin count in the header. */
export default function HistogramDemo() {
  return (
    <Histogram
      className="w-full max-w-2xl"
      title="Order value distribution"
      description="400 orders, USD"
      values={orderValues}
      binChoices={[8, 12, 20]}
      formatValue={(v) => `€${Math.round(v)}`}
    />
  )
}
