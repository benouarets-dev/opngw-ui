"use client"

import * as React from "react"

import { EventEditor } from "@/components/opngw/event-editor"
import type { GwEvent } from "@/components/opngw/groupware-shared"
import { gwCalendars, gwEvents, lookupFreeBusy } from "@/examples/groupware"
import { searchMailContacts } from "@/examples/mail"

/** The design review: guests with RSVP, "Find a time" with free/busy, recurrence and reminders. */
export default function EventEditorDemo() {
  const [saved, setSaved] = React.useState<GwEvent>()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <EventEditor
        defaultValue={gwEvents.find((e) => e.id === "review")!}
        calendars={gwCalendars}
        me={{ name: "Ada Brandt", email: "ada@opngw.com" }}
        onSave={setSaved}
        onCancel={() => setSaved(undefined)}
        onLookupFreeBusy={lookupFreeBusy}
        onCreateVideoLink={() => "https://meet.opngw.com/review"}
        onSearchContacts={searchMailContacts}
        timeZones={[
          "Europe/Berlin",
          "Europe/London",
          "America/New_York",
          "UTC",
        ]}
        locale="en-GB"
        className="rounded-xl border p-4"
      />
      {saved ? (
        <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 text-xs">
          {JSON.stringify(saved, null, 2)}
        </pre>
      ) : null}
    </div>
  )
}
