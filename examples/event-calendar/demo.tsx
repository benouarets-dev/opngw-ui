"use client"

import * as React from "react"

import { EventCalendar } from "@/components/opngw/event-calendar"
import { events, NOW } from "@/examples/scheduling"

/** The month view: multi-day bars, timed events and "+N more"; click an event or a day. */
export default function EventCalendarDemo() {
  const [last, setLast] = React.useState("Click an event or a day.")
  return (
    <div className="flex w-full flex-col gap-2">
      <EventCalendar
        events={events}
        now={NOW}
        onEventClick={(event) => setLast(`Event: ${event.title}`)}
        onSlotClick={(slot) =>
          setLast(`Slot: ${slot.date}${slot.time ? ` ${slot.time}` : ""}`)
        }
        className="w-full"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {last}
      </p>
    </div>
  )
}
