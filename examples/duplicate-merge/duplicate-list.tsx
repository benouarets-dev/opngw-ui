"use client"

import * as React from "react"

import { DuplicateList } from "@/components/opngw/duplicate-merge"
import { DUPLICATE_CANDIDATES } from "@/examples/crm"

/** The queue of detected duplicates with confidence and reason; dismiss or review. */
export default function DuplicateMergeList() {
  const [list, setList] = React.useState(DUPLICATE_CANDIDATES)
  return (
    <DuplicateList
      className="w-full"
      type="person"
      candidates={list}
      onReview={() => {}}
      onDismiss={(id) => setList((l) => l.filter((c) => c.id !== id))}
    />
  )
}
