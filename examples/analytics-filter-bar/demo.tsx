"use client"

import * as React from "react"

import {
  type AnalyticsFilter,
  AnalyticsFilterBar,
  type AnalyticsSegment,
  filtersToParams,
} from "@/components/opngw/analytics-filter-bar"

import { suggestionsFor, valueLabel } from "../analytics"

/** Filter chips with is / is not / contains, saved segments and the resulting URL query. */
export default function AnalyticsFilterBarDemo() {
  const [filters, setFilters] = React.useState<AnalyticsFilter[]>([
    { dimension: "country", operator: "is", value: "DE" },
    { dimension: "page", operator: "contains", value: "/docs" },
  ])
  const [segments, setSegments] = React.useState<AnalyticsSegment[]>([])
  return (
    <div className="grid w-full gap-3">
      <AnalyticsFilterBar
        filters={filters}
        onFiltersChange={setFilters}
        suggestions={suggestionsFor}
        formatValue={valueLabel}
        segments={segments}
        onSaveSegment={(name, f) =>
          setSegments((s) => [...s, { id: name, name, filters: f }])
        }
        onDeleteSegment={(id) =>
          setSegments((s) => s.filter((x) => x.id !== id))
        }
      />
      <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs break-all">
        ?{filtersToParams(filters).toString()}
      </code>
    </div>
  )
}
