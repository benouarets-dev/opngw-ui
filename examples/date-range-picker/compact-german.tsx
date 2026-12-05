"use client"

import * as React from "react"

import type { DateRange } from "@/components/opngw/calendar"
import { DateRangePicker } from "@/components/opngw/date-range-picker"
import { TODAY } from "@/examples/scheduling"

/** Weekends are not bookable. */
const weekend = (date: string) => {
  const day = new Date(`${date}T12:00:00`).getDay()
  return day === 0 || day === 6
}

/**
 * Compact and German: one month, no presets, weeks from Monday, weekends disabled and only
 * future dates, e.g. for booking a workshop. A second picker shows the disabled state.
 */
export default function DateRangePickerCompactGerman() {
  const [range, setRange] = React.useState<DateRange>({})
  const labels = {
    calendar: "Kalender",
    previousMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    placeholder: "Zeitraum wählen",
    from: "Startdatum",
    to: "Enddatum",
    presets: "Vorlagen",
    clear: "Leeren",
    invalid: "Kein Datum. Zum Beispiel {example}.",
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <DateRangePicker
        label="Workshop-Zeitraum"
        range={range}
        onRangeChange={setRange}
        presets={[]}
        numberOfMonths={1}
        weekStartsOn={1}
        min={TODAY}
        disabledDays={weekend}
        today={TODAY}
        locale="de-DE"
        labels={labels}
      />
      <DateRangePicker
        label="Gesperrter Zeitraum"
        defaultRange={{ from: "2026-12-21", to: "2027-01-02" }}
        disabled
        locale="de-DE"
        labels={labels}
      />
    </div>
  )
}
