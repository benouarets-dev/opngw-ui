"use client"

import * as React from "react"

import { EventEditor } from "@/components/opngw/event-editor"
import type { GwEvent } from "@/components/opngw/groupware-shared"
import { gwCalendars } from "@/examples/groupware"

/**
 * A new all-day event with only the required handlers: no guests lookup, "Find a time" or
 * video call, and no delete button because nothing is saved yet.
 */
export default function EventEditorNewAllDay() {
  const [saved, setSaved] = React.useState<string>()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <EventEditor
        defaultValue={{
          id: "new",
          calendarId: "personal",
          title: "",
          start: "2026-12-24",
          end: "2026-12-27",
          allDay: true,
        }}
        calendars={gwCalendars}
        onSave={(event: GwEvent) =>
          setSaved(`Saved “${event.title || "Untitled"}”`)
        }
        timeZones={["Europe/Berlin", "UTC"]}
        locale="en-GB"
        className="rounded-xl border p-4"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {saved}
      </p>
    </div>
  )
}
