"use client"

import { Sparkline } from "@/components/opngw/sparkline"

import { hourly, number } from "../dashboards"

/** Sparklines inline with their figures: a line, an area with a gap, and a warning tone. */
export default function SparklineDemo() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-3">
        <span className="w-24 text-muted-foreground">Requests</span>
        <Sparkline
          label="Requests"
          values={hourly.map((h) => h.requests)}
          format={(v) => number.format(v)}
        />
        <span className="tabular-nums">
          {number.format(hourly[hourly.length - 1].requests)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-muted-foreground">Visitors</span>
        <Sparkline
          label="Visitors"
          kind="area"
          values={hourly.map((h, i) =>
            i === 9 || i === 10 ? null : h.visitors
          )}
        />
        <span className="tabular-nums">
          {number.format(hourly[hourly.length - 1].visitors)}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-muted-foreground">Errors</span>
        <Sparkline label="Errors" values={hourly.map((h) => h.errors)} />
        <span className="tabular-nums">{hourly[hourly.length - 1].errors}</span>
      </div>
    </div>
  )
}
