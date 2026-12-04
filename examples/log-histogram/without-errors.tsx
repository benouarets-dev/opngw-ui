"use client"

import { LogHistogram } from "@/registry/opngw/log-histogram"

import { buckets } from "../data"

/** Without `errorLabel` every row counts as good, e.g. for an audit log. */
export default function LogHistogramWithoutErrors() {
  return (
    <div className="h-28 w-full">
      <LogHistogram
        buckets={buckets.map((b) => ({ ...b, errors: 0 }))}
        okLabel="Events"
        label="Audit events over the last hour"
      />
    </div>
  )
}
