"use client"

import * as React from "react"

import type { DateRange } from "@/components/opngw/calendar"
import { DateRangePicker } from "@/components/opngw/date-range-picker"
import { TODAY } from "@/examples/scheduling"

/** Presets relative to today, typed start and end, and two months to pick from. */
export default function DateRangePickerDemo() {
  const [range, setRange] = React.useState<DateRange>({
    from: "2026-12-02",
    to: TODAY,
  })
  return (
    <div className="flex flex-col items-center gap-2">
      <DateRangePicker
        label="Period"
        name="period"
        range={range}
        onRangeChange={setRange}
        today={TODAY}
        max={TODAY}
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        {range.from ?? "…"} – {range.to ?? "…"}
      </p>
    </div>
  )
}
