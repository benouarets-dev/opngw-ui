"use client"

import { DatePicker } from "@/components/opngw/date-picker"
import { holidays, TODAY } from "@/examples/scheduling"

/** Type a date (12/24/2026, Dec 24 or 2026-12-24) or pick one; holidays are ruled out. */
export default function DatePickerDemo() {
  return (
    <DatePicker
      label="Due date"
      defaultValue="2026-12-18"
      min={TODAY}
      disabledDays={holidays}
      today={TODAY}
    />
  )
}
