"use client"

import * as React from "react"

import {
  applyCrossFilters,
  CrossFilterProvider,
  DashboardFilterBar,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"
import { ExportShareMenu } from "@/components/opngw/export-share"
import { KpiForecast } from "@/components/opngw/kpi-forecast"
import { MultiBarChart } from "@/components/opngw/multi-bar-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { RetentionCohorts } from "@/components/opngw/retention-cohorts"
import { SparklineTable } from "@/components/opngw/sparkline-table"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import { WaterfallChart } from "@/components/opngw/waterfall-chart"
import {
  churnReasons,
  cohorts,
  MONTHS,
  mrr,
  mrrMovements,
  pct,
  PLAN_SERIES,
  revenueByPlan,
  usd,
  usdCompact,
} from "@/examples/dashboards-pro"

import { BASE, MockConsole } from "./mock"

const plans = PLAN_SERIES.map((p) => ({ value: p.key, label: p.label }))
const months = MONTHS.map((m) => ({ value: m, label: m }))

const mrrPoints = mrr.map((m, i) => ({
  label: m.month,
  actual: i < 11 ? m.mrr : null,
  forecast: i >= 10 ? Math.round(mrr[10].mrr + (i - 10) * 13_000) : null,
  low: i >= 10 ? Math.round(mrr[10].mrr + (i - 10) * 7_000) : null,
  high: i >= 10 ? Math.round(mrr[10].mrr + (i - 10) * 19_000) : null,
}))

const cohortRows = cohorts.map((c, i) => ({
  start: Date.UTC(2026, i, 1),
  size: c.size,
  retained: c.retention.slice(1).map((r) => Math.round(r * c.size)),
}))

/** The widgets, inside the cross-filter context. */
function SaasWidgets() {
  const { filters, toggle, isDimmed } = useCrossFilter()
  const shown = filters.plan?.length
    ? PLAN_SERIES.filter((p) => filters.plan.includes(p.key))
    : PLAN_SERIES
  const rows = applyCrossFilters(revenueByPlan, filters, "month")
  const chartRef = React.useRef<HTMLDivElement>(null)
  const selectedMonth = filters.month?.[0] ?? null
  const planRows = PLAN_SERIES.map((p) => ({
    key: p.key,
    label: p.label,
    values: revenueByPlan.map(
      (r) => Number(r[p.key as keyof (typeof revenueByPlan)[number]]) * 1000
    ),
  }))
  const churn = churnReasons.map((c) => ({
    ...c,
    total: c.price + c.product + c.support + c.other,
  }))
  return (
    <div className="grid grid-cols-12 gap-4">
      <KpiForecast
        className="col-span-12 lg:col-span-4"
        title="MRR"
        variant="compact"
        data={mrrPoints}
        target={470_000}
        formatValue={(v) => usdCompact.format(v)}
      />
      <KpiForecast
        className="col-span-12 lg:col-span-8"
        title="MRR trend and forecast"
        data={mrrPoints}
        target={470_000}
        height={160}
        formatValue={(v) => usdCompact.format(v)}
      />
      <div ref={chartRef} className="col-span-12 lg:col-span-7">
        <MultiBarChart
          title="Revenue by plan"
          description="USD thousands · click a month to filter"
          data={rows}
          categoryKey="month"
          series={shown}
          formatValue={(v) => `€${v}k`}
          selected={selectedMonth}
          onSelect={(m) => toggle("month", m)}
          action={
            <ExportShareMenu
              variant="icon"
              target={chartRef}
              fileName="revenue-by-plan"
              csv={{
                columns: [
                  { key: "month", label: "Month" },
                  ...PLAN_SERIES.map((p) => ({ key: p.key, label: p.label })),
                ],
                rows,
              }}
            />
          }
        />
      </div>
      <WaterfallChart
        className="col-span-12 lg:col-span-5"
        title="MRR movements"
        description="December"
        steps={mrrMovements}
        formatValue={(v) => usdCompact.format(v)}
      />
      <MultiBarChart
        className="col-span-12 lg:col-span-5"
        title="Churn by reason"
        description="Share of customers lost"
        data={churn}
        categoryKey="month"
        series={[
          { key: "price", label: "Price" },
          { key: "product", label: "Product" },
          { key: "support", label: "Support" },
          { key: "other", label: "Other" },
        ]}
        formatValue={(v) => pct.format(v)}
        selected={selectedMonth}
        onSelect={(m) => toggle("month", m)}
      />
      <div className="col-span-12 lg:col-span-7">
        <RetentionCohorts cohorts={cohortRows} periods={7} />
      </div>
      <SparklineTable
        className="col-span-12"
        title="Plans"
        description="Click a plan to filter the dashboard"
        rows={planRows}
        rowKey={(p) => p.key}
        onRowClick={(p) => toggle("plan", p.key)}
        columns={[
          {
            kind: "text",
            key: "plan",
            label: "Plan",
            value: (p) => (
              <span
                className={isDimmed("plan", p.key) ? "opacity-40" : undefined}
              >
                {p.label}
              </span>
            ),
          },
          {
            kind: "sparkline",
            key: "trend",
            label: "2026",
            values: (p) => p.values,
          },
          {
            kind: "number",
            key: "total",
            label: "Revenue",
            value: (p) => p.values.reduce((a, b) => a + b, 0),
            format: (v) => usd.format(v),
            bar: true,
          },
          {
            kind: "delta",
            key: "growth",
            label: "Growth",
            value: (p) => p.values[11] / p.values[0] - 1,
          },
        ]}
      />
    </div>
  )
}

/** SaaS metrics: MRR against target with a forecast, revenue by plan, the MRR bridge of the month (waterfall), churn reasons, retention cohorts and a plan table; a month or plan click filters every widget, the filter bar shows and clears the filters. */
export default function DashboardSaasBlock() {
  const [range, setRange] = React.useState("30d")
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="SaaS metrics"
        description="Recurring revenue, churn and retention of acme in 2026."
      >
        <TimeRangePicker value={range} onValueChange={setRange} />
      </PageHeader>
      <CrossFilterProvider>
        <div className="flex flex-col gap-4">
          <DashboardFilterBar
            dimensions={[
              { key: "plan", label: "Plan", options: plans },
              { key: "month", label: "Month", options: months },
            ]}
          />
          <SaasWidgets />
        </div>
      </CrossFilterProvider>
    </MockConsole>
  )
}
