"use client"

import * as React from "react"

import {
  CrmFilterBuilder,
  EMPTY_FILTER,
} from "@/components/opngw/crm-filter-builder"
import { DEAL_PROPERTIES, USERS } from "@/examples/crm"

/** One flat list of conditions (no groups), bare for a popover, starting empty. */
export default function CrmFilterBuilderFlat() {
  const [filter, setFilter] = React.useState(EMPTY_FILTER)
  return (
    <div className="w-full max-w-2xl rounded-lg border bg-popover p-3 shadow-md">
      <CrmFilterBuilder
        bare
        groups={false}
        properties={DEAL_PROPERTIES}
        value={filter}
        onChange={setFilter}
        users={USERS}
      />
    </div>
  )
}
