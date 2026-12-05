"use client"

import * as React from "react"

import { AreaChartCard } from "@/components/opngw/area-chart-card"
import { ComboChart } from "@/components/opngw/combo-chart"
import {
  CrossFilterProvider,
  DashboardFilterBar,
  useCrossFilter,
} from "@/components/opngw/dashboard-filters"
import { DotPlot } from "@/components/opngw/dot-plot"
import { DivergingBarChart } from "@/components/opngw/multi-bar-chart"
import { PageHeader } from "@/components/opngw/page-header"
import { SlopeChart } from "@/components/opngw/slope-chart"
import { TimeRangePicker } from "@/components/opngw/time-range-picker"
import {
  channelConversion,
  MONTHS,
  noise,
  pct,
  SOURCE_SERIES,
  trafficBySource,
  usdCompact,
} from "@/examples/dashboards-pro"

import { BASE, MockConsole } from "./mock"

const CHANNELS = [
  { key: "organic", label: "Organic" },
  { key: "paid", label: "Paid" },
  { key: "social", label: "Social" },
  { key: "email", label: "Email" },
  { key: "referral", label: "Referral" },
]

const spend = MONTHS.map((month, i) => ({
  month,
  spend: Math.round(42_000 + i * 1_800 + noise(i + 300) * 8_000),
  revenue: Math.round(96_000 + i * 6_400 + noise(i + 330) * 18_000),
}))

const cac = CHANNELS.map((c, i) => ({
  key: c.key,
  label: c.label,
  value: Math.round(40 + noise(i + 800) * 180),
  before: Math.round(50 + noise(i + 820) * 170),
}))

/** The widgets, inside the cross-filter context. */
function MarketingWidgets() {
  const { filters, toggle, isDimmed } = useCrossFilter()
  const channels = filters.channel ?? []
  const keep = <T extends { key: string }>(items: T[]) =>
    channels.length ? items.filter((i) => channels.includes(i.key)) : items
  return (
    <div className="grid grid-cols-12 gap-4">
      <AreaChartCard
        className="col-span-12 lg:col-span-8"
        title="Visitors by channel"
        description="Weekly"
        data={trafficBySource}
        categoryKey="week"
        series={SOURCE_SERIES.map((s) => ({
          ...s,
          color: isDimmed("channel", s.key) ? "var(--muted)" : undefined,
        }))}
      />
      <DotPlot
        className="col-span-12 lg:col-span-4"
        title="Cost per acquisition"
        description="USD, last vs. this month"
        variant="dumbbell"
        rows={keep(cac)}
        formatValue={(v) => `$${v}`}
        labels={{ before: "Last month", after: "This month" }}
      />
      <ComboChart
        className="col-span-12 lg:col-span-7"
        title="Spend and attributed revenue"
        description="USD per month, one axis"
        data={spend}
        categoryKey="month"
        formatValue={(v) => usdCompact.format(v)}
        series={[
          { key: "spend", label: "Spend", type: "bar" },
          { key: "revenue", label: "Attributed revenue", type: "line" },
        ]}
      />
      <SlopeChart
        className="col-span-12 lg:col-span-5"
        title="Conversion by channel"
        fromLabel="Q3"
        toLabel="Q4"
        items={keep(channelConversion)}
        formatValue={(v) => pct.format(v)}
      />
      <DivergingBarChart
        className="col-span-12 lg:col-span-6"
        title="Return on ad spend, change"
        description="Points against last quarter"
        data={keep(
          CHANNELS.map((c, i) => ({
            key: c.key,
            label: c.label,
            value: +((noise(i + 900) - 0.45) * 2).toFixed(2),
          }))
        ).sort((a, b) => b.value - a.value)}
        formatValue={(v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}`}
        labels={{ above: "Improved", below: "Declined" }}
      />
      <div className="col-span-12 flex flex-col gap-3 rounded-xl border bg-card p-4 lg:col-span-6">
        <h2 className="text-sm font-medium">Channels</h2>
        <p className="text-sm text-muted-foreground">
          Pick channels to filter every widget; the visitors chart keeps the
          others in grey.
        </p>
        <div className="flex flex-wrap gap-2">
          {CHANNELS.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={channels.includes(c.key)}
              onClick={() => toggle("channel", c.key)}
              className="rounded-full border px-3 py-1 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:bg-muted"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Marketing: visitors by channel (stacked areas), cost per acquisition as dumbbells, spend and attributed revenue on one axis, conversion slopes per channel and the change of return on ad spend; the channel filter (bar or chips) narrows every widget. */
export default function DashboardMarketingBlock() {
  const [range, setRange] = React.useState("30d")
  return (
    <MockConsole pathname={BASE}>
      <PageHeader
        title="Marketing"
        description="Acquisition channels of acme in 2026."
      >
        <TimeRangePicker value={range} onValueChange={setRange} />
      </PageHeader>
      <CrossFilterProvider>
        <div className="flex flex-col gap-4">
          <DashboardFilterBar
            dimensions={[
              {
                key: "channel",
                label: "Channel",
                options: CHANNELS.map((c) => ({
                  value: c.key,
                  label: c.label,
                })),
              },
            ]}
          />
          <MarketingWidgets />
        </div>
      </CrossFilterProvider>
    </MockConsole>
  )
}
