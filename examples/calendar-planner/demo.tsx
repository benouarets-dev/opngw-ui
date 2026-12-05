"use client"

import * as React from "react"

import { CalendarPlanner } from "@/components/opngw/calendar-planner"
import { gwCalendars, gwEvents } from "@/examples/groupware"
import { MAIL_NOW } from "@/examples/mail"

/** Four calendars with recurring events; switch between day, week, month, agenda and year. */
export default function CalendarPlannerDemo() {
  const [calendars, setCalendars] = React.useState(gwCalendars)
  const [picked, setPicked] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-2">
      <CalendarPlanner
        events={gwEvents}
        calendars={calendars}
        onCalendarToggle={(id, visible) =>
          setCalendars((all) =>
            all.map((c) => (c.id === id ? { ...c, visible } : c))
          )
        }
        onSelectEvent={(o) =>
          setPicked(`${o.event.title} · ${o.start.toLocaleString("en-GB")}`)
        }
        onCreate={(slot) =>
          setPicked(`New event at ${slot.start.toLocaleString("en-GB")}`)
        }
        defaultView="month"
        now={MAIL_NOW}
        locale="en-GB"
        className="h-[40rem] w-full rounded-xl border"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {picked}
      </p>
    </div>
  )
}
