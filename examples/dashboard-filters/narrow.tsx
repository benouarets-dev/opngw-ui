"use client"

import {
  CrossFilterProvider,
  DashboardFilterBar,
} from "@/components/opngw/dashboard-filters"

import { salesDimensions } from "../dashboards-pro"

/**
 * On a phone, or wherever the bar is narrower than 42rem (it measures its own width with a
 * container query), the filter menus and the comparison toggle move behind one "Filters (n)"
 * button that opens a bottom sheet with a checkbox list per dimension. Active filters stay in the
 * bar as removable chips.
 */
export default function DashboardFiltersNarrow() {
  return (
    <CrossFilterProvider
      defaultValue={{ region: ["EMEA"], category: ["Software"] }}
    >
      <div className="w-full max-w-sm rounded-xl border p-3">
        <DashboardFilterBar dimensions={salesDimensions} />
      </div>
    </CrossFilterProvider>
  )
}
