"use client"

import * as React from "react"

import {
  DuplicateMerge,
  type MergeResult,
} from "@/components/opngw/duplicate-merge"
import { CONTACT_PROPERTIES, DUPLICATES, USERS } from "@/examples/crm"

/** Three versions of one contact side by side: pick the value per property, choose the primary, and merge. */
export default function DuplicateMergeDemo() {
  const [result, setResult] = React.useState<MergeResult | null>(null)
  if (result)
    return (
      <div
        className="w-full rounded-xl border bg-card p-4 text-sm"
        role="status"
      >
        <p className="font-medium">
          Merged {result.mergedIds.length} records into{" "}
          {String(result.values.name)} ({result.primaryId}).
        </p>
        <button
          type="button"
          className="mt-2 text-primary hover:underline"
          onClick={() => setResult(null)}
        >
          Start over
        </button>
      </div>
    )
  return (
    <DuplicateMerge
      className="w-full"
      type="person"
      records={DUPLICATES}
      properties={CONTACT_PROPERTIES.filter((p) => !p.hidden)}
      users={USERS}
      onMerge={setResult}
      onCancel={() => {}}
    />
  )
}
