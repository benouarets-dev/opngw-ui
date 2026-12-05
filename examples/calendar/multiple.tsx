"use client"

import * as React from "react"

import { Calendar } from "@/components/opngw/calendar"
import { isWeekend, TODAY } from "@/examples/scheduling"

/** Up to five weekdays, e.g. for on-call shifts; weekends are ruled out. */
export default function CalendarMultiple() {
  const [days, setDays] = React.useState(["2026-12-09", "2026-12-16"])
  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        mode="multiple"
        values={days}
        onValuesChange={setDays}
        maxSelected={5}
        disabled={isWeekend}
        today={TODAY}
        className="rounded-lg border"
      />
      <p className="text-xs text-muted-foreground">{days.length} of 5 days</p>
    </div>
  )
}
