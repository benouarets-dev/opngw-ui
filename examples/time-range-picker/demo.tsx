"use client"

import * as React from "react"

import {
  parseTimeRange,
  TimeRangePicker,
} from "@/components/opngw/time-range-picker"

/** Controlled with `onValueChange`; the value is ready for a URL parameter. */
export default function TimeRangePickerDemo() {
  const [value, setValue] = React.useState("24h")
  const range = parseTimeRange(value, Date.UTC(2026, 0, 15, 12))
  return (
    <div className="flex flex-col items-start gap-3">
      <TimeRangePicker value={value} onValueChange={setValue} />
      <p className="font-mono text-xs text-muted-foreground">
        ?range={value}
        {range && ` → ${range.from.toISOString()} – ${range.to.toISOString()}`}
      </p>
    </div>
  )
}
