"use client"

import { SmallMultiples } from "@/components/opngw/small-multiples"

import { services } from "../dashboards-pro"

const days = Array.from({ length: 30 }, (_, i) => `Nov ${i + 1}`)

/** Requests per service on one shared scale; hover a panel to move the crosshair through all. */
export default function SmallMultiplesDemo() {
  return (
    <SmallMultiples
      className="w-full max-w-4xl"
      title="Requests per service"
      description="Thousands per day, shared scale"
      x={days}
      panels={services.map((s) => ({
        key: s.key,
        label: s.label,
        values: s.series,
      }))}
      highlight={["worker"]}
    />
  )
}
