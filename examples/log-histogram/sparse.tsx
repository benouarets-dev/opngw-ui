"use client"

import { LogHistogram } from "@/registry/opngw/log-histogram"

import { END } from "../data"

const DAY = 86_400_000

/** Mostly empty buckets keep a faint baseline; over more than two days the axis shows dates. */
export default function LogHistogramSparse() {
  const days = Array.from({ length: 14 }, (_, i) => ({
    at: END - (14 - i) * DAY,
    size: DAY,
    ok: i % 4 === 1 ? 20 + i * 3 : 0,
    errors: i === 9 ? 6 : 0,
  }))
  return (
    <div className="h-28 w-full">
      <LogHistogram
        buckets={days}
        okLabel="Builds"
        errorLabel="Failed"
        locale="en-US"
        label="Builds over two weeks"
      />
    </div>
  )
}
