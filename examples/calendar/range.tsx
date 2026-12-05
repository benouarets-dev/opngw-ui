"use client"

import * as React from "react"

import { Calendar, type DateRange } from "@/components/opngw/calendar"
import { holidays, TODAY } from "@/examples/scheduling"

/** A range over two months; no days in the past, holidays ruled out. */
export default function CalendarRange() {
  const [range, setRange] = React.useState<DateRange>({
    from: "2026-12-14",
    to: "2026-12-18",
  })
  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        mode="range"
        range={range}
        onRangeChange={setRange}
        numberOfMonths={2}
        min={TODAY}
        disabled={holidays}
        today={TODAY}
        className="rounded-lg border"
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        {range.from ?? "…"} – {range.to ?? "…"}
      </p>
    </div>
  )
}
