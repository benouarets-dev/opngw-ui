"use client"

import { Calendar } from "@/components/opngw/calendar"
import { TODAY } from "@/examples/scheduling"

/** One day; arrows, Page Up and Down, Home and End move through the grid. */
export default function CalendarDemo() {
  return (
    <Calendar
      today={TODAY}
      defaultValue="2026-12-11"
      className="rounded-lg border"
    />
  )
}
