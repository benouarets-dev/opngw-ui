"use client"

import { SparklineTable } from "@/components/opngw/sparkline-table"

import { services } from "../dashboards-pro"

type Service = (typeof services)[number]

/** Column sparklines on one shared scale (compare levels), clickable rows, no card. */
export default function SparklineTableBars() {
  return (
    <div className="w-full max-w-2xl">
      <SparklineTable<Service>
        bare
        rows={services}
        rowKey={(s) => s.key}
        onRowClick={(s) => window.alert(`Open ${s.label}`)}
        columns={[
          {
            kind: "text",
            key: "name",
            label: "Service",
            value: (s) => s.label,
          },
          {
            kind: "sparkline",
            key: "trend",
            label: "Daily load",
            values: (s) => s.series,
            variant: "bars",
            sharedScale: true,
          },
          { kind: "number", key: "p95", label: "p95 ms", value: (s) => s.p95 },
        ]}
      />
    </div>
  )
}
