"use client"

import { CalendarPlanner } from "@/components/opngw/calendar-planner"
import { gwCalendars, gwEvents } from "@/examples/groupware"
import { MAIL_NOW } from "@/examples/mail"

/**
 * The week view in German: `de-DE` dates, weeks starting on Monday, German labels and no
 * sidebar, as in a narrow panel next to the inbox.
 */
export default function CalendarPlannerWeekGerman() {
  return (
    <CalendarPlanner
      events={gwEvents}
      calendars={gwCalendars}
      defaultView="week"
      weekStartsOn={1}
      showSidebar={false}
      now={MAIL_NOW}
      locale="de-DE"
      labels={{
        calendar: "Kalender",
        today: "Heute",
        previous: "Zurück",
        next: "Weiter",
        newEvent: "Neuer Termin",
        views: {
          day: "Tag",
          week: "Woche",
          month: "Monat",
          agenda: "Agenda",
          year: "Jahr",
        },
        calendars: "Kalender",
        allDay: "Ganztägig",
        more: "+{n} weitere",
        noEvents: "Keine Termine in diesem Zeitraum.",
        repeats: "Wiederholt sich",
        miniMonth: "Datum wählen",
        week: "KW {n}",
      }}
      className="h-[36rem] w-full rounded-xl border"
    />
  )
}
