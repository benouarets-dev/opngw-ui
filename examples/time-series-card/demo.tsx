"use client"

import { TimeSeriesCard } from "@/registry/opngw/time-series-card"

import { hourLabel, hours } from "../data"

/** Requests per hour stacked over errors, the hour labels formatted by `formatX`. */
export default function TimeSeriesCardDemo() {
  return (
    <TimeSeriesCard
      className="w-full"
      title="Requests"
      description="Last 24 hours"
      data={hours.map((h) => ({
        at: h.at,
        ok: h.requests - h.errors,
        errors: h.errors,
      }))}
      formatX={(at) => hourLabel(Number(at))}
      series={[
        { key: "ok", label: "Requests" },
        { key: "errors", label: "Errors", color: "var(--destructive)" },
      ]}
    />
  )
}
