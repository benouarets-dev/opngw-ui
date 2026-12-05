"use client"

import * as React from "react"

import {
  type CrmFilter,
  CrmFilterBuilder,
  matchesFilter,
} from "@/components/opngw/crm-filter-builder"
import {
  CONTACT_PROPERTIES,
  CONTACT_ROWS,
  CONTACT_VIEWS,
  NOW,
  USERS,
} from "@/examples/crm"

/** Groups of conditions joined with AND / OR, with type-aware operators; the count below updates live. */
export default function CrmFilterBuilderDemo() {
  const [filter, setFilter] = React.useState<CrmFilter>(
    CONTACT_VIEWS[2]!.filter
  )
  const count = CONTACT_ROWS.filter((r) =>
    matchesFilter(r.values, filter, NOW)
  ).length
  return (
    <div className="grid w-full gap-2">
      <CrmFilterBuilder
        properties={CONTACT_PROPERTIES}
        value={filter}
        onChange={setFilter}
        users={USERS}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {count} of {CONTACT_ROWS.length} contacts match
      </p>
    </div>
  )
}
