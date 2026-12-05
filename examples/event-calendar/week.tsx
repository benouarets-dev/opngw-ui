"use client"

import { EventCalendar } from "@/components/opngw/event-calendar"
import { events, NOW } from "@/examples/scheduling"

/** The week view from Monday: all-day row, overlapping events side by side, the now line. */
export default function EventCalendarWeek() {
  return (
    <EventCalendar
      events={events}
      now={NOW}
      defaultView="week"
      weekStartsOn={1}
      dayStartHour={8}
      locale="en-GB"
      className="w-full"
    />
  )
}
