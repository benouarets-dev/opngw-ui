"use client"

import { TableChart } from "@/components/opngw/table-chart"

import { compact, pct, services } from "../dashboards-pro"

/**
 * Service health: requests as bars, error rate heat-shaded with status icons, p95 with a
 * threshold warning, and a 30-day sparkline.
 */
export default function TableChartServices() {
  return (
    <TableChart
      className="w-full max-w-4xl"
      caption="Services, last 30 days"
      rows={services}
      rowKey={(row) => String(row.key)}
      columns={[
        { key: "label", label: "Service", className: "font-mono" },
        {
          key: "requests",
          label: "Requests",
          kind: "bar",
          format: (v) => compact.format(v),
        },
        {
          key: "errorRate",
          label: "Errors",
          kind: "heat",
          color: "var(--chart-2)",
          format: (v) => pct.format(v),
          tone: (v) =>
            typeof v === "number" && v > 0.015
              ? "critical"
              : typeof v === "number" && v > 0.008
                ? "warning"
                : "good",
        },
        {
          key: "p95",
          label: "p95",
          kind: "number",
          format: (v) => `${v} ms`,
          tone: (v) =>
            typeof v === "number" && v > 300 ? "warning" : undefined,
        },
        { key: "series", label: "Requests per day", kind: "sparkline" },
      ]}
    />
  )
}
