"use client"

import { Calendar } from "@/components/opngw/calendar"
import { TODAY } from "@/examples/scheduling"

/** German names from Intl; the week starts on Monday, as in Germany. */
export default function CalendarLocale() {
  return (
    <Calendar
      locale="de-DE"
      today={TODAY}
      defaultValue={TODAY}
      labels={{
        calendar: "Kalender",
        previousMonth: "Vorheriger Monat",
        nextMonth: "Nächster Monat",
      }}
      className="rounded-lg border"
    />
  )
}
