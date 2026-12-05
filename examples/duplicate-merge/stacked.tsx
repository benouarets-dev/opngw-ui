"use client"

import { DuplicateMerge } from "@/components/opngw/duplicate-merge"
import { CONTACT_PROPERTIES, DUPLICATES, USERS } from "@/examples/crm"

/** Two records, the stacked layout for narrow screens, only differing values. */
export default function DuplicateMergeStacked() {
  return (
    <DuplicateMerge
      className="w-full max-w-2xl"
      type="person"
      layout="stacked"
      defaultOnlyConflicts
      records={DUPLICATES.slice(0, 2)}
      properties={CONTACT_PROPERTIES}
      users={USERS}
      onMerge={() => {}}
    />
  )
}
