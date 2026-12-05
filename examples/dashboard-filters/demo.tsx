"use client"

import {
  ChartSpecPreview,
  DEFAULT_CHART_SPEC_OPTIONS,
  type ChartSpec,
} from "@/components/opngw/chart-builder"
import {
  applyCrossFilters,
  CrossFilterProvider,
  DashboardFilterBar,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"
import { PivotTable } from "@/components/opngw/pivot-table"

import { salesDimensions, salesRows, usd } from "../dashboards-pro"

const base: Omit<ChartSpec, "dimension" | "type" | "title"> = {
  dataset: "sales",
  measures: [{ field: "revenue", aggregate: "sum" }],
  colors: {},
  options: { ...DEFAULT_CHART_SPEC_OPTIONS, legend: false },
}

/** A chart that filters the dashboard by its dimension and dims its own unselected bars. */
function FilteredChart({
  dimension,
  type,
  title,
}: {
  dimension: string
  type: ChartSpec["type"]
  title: string
}) {
  const filter = useCrossFilter()
  const rows = applyCrossFilters(salesRows, filter.filters, dimension)
  return (
    <ChartSpecPreview
      spec={{
        ...base,
        dimension,
        type,
        title,
        options: { ...base.options, legend: type === "pie" },
      }}
      datasets={[
        {
          key: "sales",
          label: "Sales",
          rows,
          fields: [
            { key: dimension, label: title, role: "dimension" },
            { key: "revenue", label: "Revenue", role: "measure", unit: "EUR" },
          ],
        },
      ]}
      height={200}
      onSelect={filter.toggle}
      isDimmed={(v) => filter.isDimmed(dimension, v)}
    />
  )
}

function Pivot() {
  const { filters } = useCrossFilter()
  return (
    <PivotTable
      data={applyCrossFilters(salesRows, filters)}
      fields={[
        { key: "region", label: "Region" },
        { key: "category", label: "Category" },
        { key: "revenue", label: "Revenue", format: (v) => usd.format(v) },
      ]}
      defaultConfig={{
        rows: ["region"],
        column: "category",
        values: [{ field: "revenue", aggregate: "sum" }],
      }}
    />
  )
}

/**
 * Cross-filtering: click a bar or a donut segment and every widget filters to it; the filter bar
 * shows the selection as chips and adds filters from menus.
 */
export default function DashboardFiltersDemo() {
  return (
    <CrossFilterProvider>
      <div className="flex w-full max-w-5xl flex-col gap-4">
        <DashboardFilterBar dimensions={salesDimensions} />
        <div className="grid gap-4 md:grid-cols-3">
          <FilteredChart dimension="region" type="bar" title="Region" />
          <FilteredChart dimension="category" type="pie" title="Category" />
          <FilteredChart dimension="quarter" type="column" title="Quarter" />
        </div>
        <Pivot />
      </div>
    </CrossFilterProvider>
  )
}
