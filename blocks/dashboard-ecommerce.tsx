"use client"

import * as React from "react"

import {
  applyCrossFilters,
  CrossFilterProvider,
  DashboardFilterBar,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"
import { DrilldownPie } from "@/components/opngw/drilldown-pie"
import { Histogram } from "@/components/opngw/histogram"
import { MultiBarChart } from "@/components/opngw/multi-bar-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { ProgressRings } from "@/components/opngw/progress-rings"
import { SankeyChart } from "@/components/opngw/sankey-chart"
import { StatCard } from "@/components/opngw/stat-card"
import { TableChart } from "@/components/opngw/table-chart"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import {
  compact,
  funnelFlow,
  orderValues,
  pct,
  productTable,
  salesDimensions,
  salesRows,
  usd,
  usdCompact,
} from "@/examples/dashboards-pro"

import { BASE, MockConsole } from "./mock"

const CATEGORIES = ["Hardware", "Software", "Services"]
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"]

/** The widgets, inside the cross-filter context. */
function EcommerceWidgets() {
  const { filters, toggle, set } = useCrossFilter()
  const rows = applyCrossFilters(salesRows, filters)
  const revenue = rows.reduce((s, r) => s + r.revenue, 0)
  const orders = rows.reduce((s, r) => s + r.orders, 0)
  const byQuarter = QUARTERS.map((quarter) => ({
    quarter,
    ...Object.fromEntries(
      CATEGORIES.map((c) => [
        c,
        applyCrossFilters(rows, { quarter: [quarter], category: [c] }).reduce(
          (s, r) => s + r.revenue,
          0
        ),
      ])
    ),
  }))
  const regionRows = applyCrossFilters(salesRows, filters, "region")
  const regions = [...new Set(salesRows.map((r) => r.region))].map(
    (region) => ({
      key: region,
      label: region,
      children: [
        ...new Set(
          salesRows.filter((r) => r.region === region).map((r) => r.country)
        ),
      ].map((country) => ({
        key: country,
        label: country,
        value: regionRows
          .filter((r) => r.country === country)
          .reduce((s, r) => s + r.revenue, 0),
      })),
    })
  )
  const trend = QUARTERS.map((q) =>
    applyCrossFilters(rows, { quarter: [q] }).reduce((s, r) => s + r.revenue, 0)
  )
  return (
    <div className="grid grid-cols-12 gap-4">
      <StatCard
        className="col-span-12 sm:col-span-6 lg:col-span-3"
        label="Revenue"
        value={usdCompact.format(revenue)}
        trend={{ value: "8.2 %", direction: "up", goodDirection: "up" }}
        points={trend}
      />
      <StatCard
        className="col-span-12 sm:col-span-6 lg:col-span-3"
        label="Orders"
        value={compact.format(orders)}
        trend={{ value: "3.1 %", direction: "up", goodDirection: "up" }}
      />
      <StatCard
        className="col-span-12 sm:col-span-6 lg:col-span-3"
        label="Average order"
        value={usd.format(orders ? revenue / orders : 0)}
        trend={{ value: "1.4 %", direction: "down", goodDirection: "up" }}
      />
      <StatCard
        className="col-span-12 sm:col-span-6 lg:col-span-3"
        label="Conversion"
        value={pct.format(0.0284)}
        trend={{ value: "0.3 pt", direction: "up", goodDirection: "up" }}
      />
      <MultiBarChart
        className="col-span-12 lg:col-span-7"
        title="Revenue by quarter and category"
        description="Click a quarter to filter"
        data={byQuarter}
        categoryKey="quarter"
        series={CATEGORIES.map((c) => ({ key: c, label: c }))}
        formatValue={(v) => usdCompact.format(v)}
        selected={filters.quarter?.[0] ?? null}
        onSelect={(q) => toggle("quarter", q)}
        hidden={
          filters.category?.length
            ? CATEGORIES.filter((c) => !filters.category.includes(c))
            : []
        }
        onHiddenChange={(h) =>
          set(
            "category",
            h.length ? CATEGORIES.filter((c) => !h.includes(c)) : []
          )
        }
      />
      <DrilldownPie
        className="col-span-12 lg:col-span-5"
        title="Revenue by region"
        description="Open a region to filter by it"
        data={regions}
        path={filters.region?.length === 1 ? filters.region : []}
        onPathChange={(path) => set("region", path.slice(0, 1))}
        formatValue={(v) => usdCompact.format(v)}
      />
      <Histogram
        className="col-span-12 lg:col-span-6"
        title="Order values"
        description="Last 400 orders"
        values={orderValues}
        binChoices={[8, 12, 20]}
        formatValue={(v) => `$${Math.round(v)}`}
      />
      <ProgressRings
        className="col-span-12 lg:col-span-6"
        title="Quarter goals"
        goals={[
          {
            key: "rev",
            label: "Revenue",
            value: revenue / 1e6,
            target: 2.6,
            unit: "M USD",
          },
          { key: "orders", label: "Orders", value: orders, target: 6_000 },
          { key: "nps", label: "NPS", value: 52, target: 50 },
        ]}
      />
      <SankeyChart
        className="col-span-12"
        title="Shopper flow"
        description="Source → landing → outcome, last 30 days"
        nodes={funnelFlow.nodes.map((n) =>
          n.key === "left" ? { ...n, color: "var(--muted-foreground)" } : n
        )}
        links={funnelFlow.links}
        height={280}
      />
      <div className="col-span-12 flex flex-col gap-2 rounded-xl border bg-card p-4">
        <h2 className="text-sm font-medium">Top products</h2>
        <TableChart
          caption="Top products, last 14 days"
          rows={productTable}
          defaultSort={{ key: "revenue", direction: "desc" }}
          columns={[
            { key: "product", label: "Product" },
            {
              key: "revenue",
              label: "Revenue",
              kind: "bar",
              format: (v) => usd.format(v),
            },
            {
              key: "change",
              label: "Change",
              kind: "delta",
              format: (v) => pct.format(v),
            },
            { key: "series", label: "Units per day", kind: "sparkline" },
            {
              key: "returnRate",
              label: "Returns",
              kind: "heat",
              color: "var(--chart-2)",
              format: (v) => pct.format(v),
            },
          ]}
        />
      </div>
    </div>
  )
}

/** E-commerce: revenue, orders, average order and conversion tiles, revenue by quarter and category, a region drill-down pie, order value distribution, quarter goals, the shopper flow (Sankey) and top products; quarters, categories (legend) and regions (pie) cross-filter every widget. */
export default function DashboardEcommerceBlock() {
  const [range, setRange] = React.useState("30d")
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Store performance"
        description="Sales of the Acme online store."
      >
        <TimeRangePicker value={range} onValueChange={setRange} />
      </PageHeader>
      <CrossFilterProvider>
        <div className="flex flex-col gap-4">
          <DashboardFilterBar dimensions={salesDimensions} />
          <EcommerceWidgets />
        </div>
      </CrossFilterProvider>
    </MockConsole>
  )
}
