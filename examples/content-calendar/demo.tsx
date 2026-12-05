"use client"

import * as React from "react"

import {
  type CalendarPublish,
  ContentCalendar,
} from "@/components/opngw/content-calendar"
import { CMS_CALENDAR, CMS_NOW } from "@/examples/cms"

/**
 * December's publishes by content type. Drag a scheduled post to another day, or focus it and
 * press Alt + arrow keys; switch to the agenda for a list.
 */
export default function ContentCalendarDemo() {
  const [items, setItems] = React.useState<CalendarPublish[]>(CMS_CALENDAR)
  return (
    <ContentCalendar
      className="w-full"
      items={items}
      today={CMS_NOW.slice(0, 10)}
      onReschedule={(id, at) =>
        setItems((list) =>
          list.map((i) =>
            i.id === id
              ? { ...i, at, status: at > CMS_NOW ? "scheduled" : i.status }
              : i
          )
        )
      }
    />
  )
}
