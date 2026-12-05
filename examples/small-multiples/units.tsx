"use client"

import { SmallMultiples } from "@/components/opngw/small-multiples"

import { services } from "../dashboards-pro"

const days = Array.from({ length: 30 }, (_, i) => `Nov ${i + 1}`)
const api = services[0].series

/** Measures of different units side by side instead of a dual axis: each panel its own scale and format. */
export default function SmallMultiplesUnits() {
  return (
    <SmallMultiples
      className="w-full max-w-4xl"
      title="API health"
      sharedScale={false}
      kind="line"
      columns={3}
      colorBy="series"
      x={days}
      panels={[
        { key: "rps", label: "Requests", unit: "k/day", values: api },
        {
          key: "err",
          label: "Errors",
          unit: "%",
          values: api.map((v) => +(v / 90).toFixed(2)),
          format: (v) => `${v.toFixed(2)} %`,
        },
        {
          key: "p95",
          label: "p95",
          unit: "ms",
          values: api.map((v) => v * 2 + 40),
          format: (v) => `${v} ms`,
        },
      ]}
    />
  )
}
