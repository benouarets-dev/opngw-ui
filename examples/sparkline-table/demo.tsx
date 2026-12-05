"use client"

import { SparklineTable } from "@/components/opngw/sparkline-table"

import { compact, pct, services } from "../dashboards-pro"

type Service = (typeof services)[number]

/** Services with an inline bar, a 30-day sparkline and the error-rate change; sort by a number column. */
export default function SparklineTableDemo() {
  return (
    <SparklineTable<Service>
      className="w-full max-w-4xl"
      title="Services"
      description="Last 30 days"
      rows={services}
      rowKey={(s) => s.key}
      defaultSort={{ key: "requests", direction: "desc" }}
      columns={[
        {
          kind: "text",
          key: "name",
          label: "Service",
          value: (s) => <span className="font-mono">{s.label}</span>,
        },
        {
          kind: "number",
          key: "requests",
          label: "Requests",
          value: (s) => s.requests,
          format: (v) => compact.format(v),
          bar: true,
        },
        {
          kind: "sparkline",
          key: "trend",
          label: "Trend",
          values: (s) => s.series,
          variant: "area",
        },
        {
          kind: "number",
          key: "errors",
          label: "Error rate",
          value: (s) => s.errorRate,
          format: (v) => pct.format(v),
        },
        {
          kind: "delta",
          key: "change",
          label: "vs. last month",
          value: (s) => (s.series[29] - s.series[0]) / s.series[0],
          invert: true,
        },
      ]}
    />
  )
}
