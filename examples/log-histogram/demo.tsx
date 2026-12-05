"use client"

import { LogHistogram } from "@/registry/opngw/log-histogram"

import { buckets } from "../data"

export default function LogHistogramDemo() {
  return (
    <div className="h-28 w-full">
      <LogHistogram
        buckets={buckets}
        okLabel="Requests"
        errorLabel="Errors"
        locale="en-US"
        label="Requests over the last hour"
      />
    </div>
  )
}
