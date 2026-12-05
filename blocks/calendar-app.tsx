"use client"

import { CalendarIcon } from "lucide-react"
import * as React from "react"

import { CalendarSection, gwEvents } from "@/examples/groupware-apps"

/**
 * A calendar app: day, week, month, agenda and year views over four calendars (one shared, one
 * read-only) with visibility toggles and a mini-month; recurring events (weekdays stand-up,
 * last-Friday 1:1, fortnightly releases, yearly birthdays); and the event editor with time
 * zones, recurrence, reminders, guests with RSVP and a free/busy scheduling assistant.
 */
export default function CalendarAppBlock() {
  const [events, setEvents] = React.useState(gwEvents)
  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 font-semibold">
        <CalendarIcon className="size-5" /> Calendar
      </header>
      <CalendarSection
        events={events}
        onEventsChange={setEvents}
        className="min-h-0 flex-1"
      />
    </div>
  )
}
