"use client"

import { ContentCalendar } from "@/components/opngw/content-calendar"
import { CMS_CALENDAR, CMS_NOW } from "@/examples/cms"

/** Read-only (no `onReschedule`), German dates, weeks starting on Monday, in the agenda-ready month view. */
export default function ContentCalendarGerman() {
  return (
    <ContentCalendar
      className="w-full"
      items={CMS_CALENDAR}
      today={CMS_NOW.slice(0, 10)}
      locale="de"
      maxPerDay={2}
      labels={{
        calendar: "Redaktionskalender",
        today: "Heute",
        month: "Monat",
        agenda: "Agenda",
        more: "+{n} weitere",
        moveHint: "Geplante und veröffentlichte Inhalte.",
        statuses: {
          draft: "Entwurf",
          published: "Veröffentlicht",
          changed: "Geändert",
          scheduled: "Geplant",
          archived: "Archiviert",
        },
      }}
    />
  )
}
