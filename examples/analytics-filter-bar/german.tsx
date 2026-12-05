"use client"

import * as React from "react"

import {
  type AnalyticsFilter,
  AnalyticsFilterBar,
} from "@/components/opngw/analytics-filter-bar"

import { suggestionsFor } from "../analytics"

const DIMENSIONS = [
  { key: "page", label: "Seite" },
  { key: "referrer", label: "Quelle" },
  { key: "country", label: "Land" },
  { key: "browser", label: "Browser" },
  { key: "device", label: "Gerät" },
]

/**
 * German labels with four dimensions and no saved segments: one excluding filter to start with,
 * and "Alle entfernen" once there are filters.
 */
export default function AnalyticsFilterBarGerman() {
  const [filters, setFilters] = React.useState<AnalyticsFilter[]>([
    { dimension: "device", operator: "is_not", value: "mobile" },
  ])
  return (
    <AnalyticsFilterBar
      className="w-full"
      filters={filters}
      onFiltersChange={setFilters}
      dimensions={DIMENSIONS}
      suggestions={suggestionsFor}
      labels={{
        filters: "Filter",
        addFilter: "Filter hinzufügen",
        dimension: "Dimension",
        operator: "Operator",
        value: "Wert",
        is: "ist",
        is_not: "ist nicht",
        contains: "enthält",
        apply: "Anwenden",
        remove: "Filter entfernen",
        clear: "Alle entfernen",
        segments: "Segmente",
        saveSegment: "Als Segment speichern",
        segmentName: "Name des Segments",
        save: "Speichern",
        noSegments: "Noch keine gespeicherten Segmente.",
        deleteSegment: "Segment löschen",
        edit: "Filter bearbeiten",
      }}
    />
  )
}
