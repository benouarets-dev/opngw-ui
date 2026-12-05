"use client"

import { CalendarDaysIcon, ClockIcon, MapPinIcon } from "lucide-react"
import * as React from "react"

import type { DateRange } from "@/components/opngw/calendar"
import { DateRangePicker } from "@/components/opngw/date-range-picker"
import {
  EventCalendar,
  type CalendarEvent,
  type EventCalendarView,
} from "@/components/opngw/event-calendar"
import { PageHeader } from "@/components/opngw/page-header"
import { SiteHeader } from "@/components/opngw/site-header"
import { UserAvatar } from "@/components/opngw/user-avatar"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { events, NOW, team, type TeamEvent } from "@/examples/scheduling"

import { MockLink } from "./mock"

const NAV = [
  { href: "/calendar", label: "Calendar", current: true },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/board", label: "Board" },
]

const when = new Intl.DateTimeFormat("en", {
  dateStyle: "full",
  timeZone: "UTC",
})
const time = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

/** Plain spaces, so the server's and the browser's ICU render the same text. */
const plain = (text: string) => text.replace(/[\u2009\u202f]/g, " ")

function describeTime(event: CalendarEvent) {
  const start = new Date(
    `${event.start.length > 10 ? event.start : `${event.start}T00:00`}Z`
  )
  if (!event.start.includes("T")) {
    const end = event.end ? new Date(`${event.end}T00:00Z`) : start
    return event.end && event.end !== event.start
      ? plain(when.formatRange(start, end))
      : `${when.format(start)}, all day`
  }
  const end = event.end ? new Date(`${event.end}Z`) : start
  return `${when.format(start)}, ${plain(time.formatRange(start, end))}`
}

/**
 * A team calendar: month and week views of the team's events, a date range filter that jumps
 * to the period and hides everything outside it, and a sheet with an event's time, place,
 * description and attendees.
 */
export default function TeamCalendarBlock() {
  const [range, setRange] = React.useState<DateRange>({})
  const [date, setDate] = React.useState(NOW.slice(0, 10))
  const [view, setView] = React.useState<EventCalendarView>("month")
  const [open, setOpen] = React.useState<TeamEvent>()

  const filtered =
    range.from && range.to
      ? events.filter((event) => {
          const start = event.start.slice(0, 10)
          const end = (event.end ?? event.start).slice(0, 10)
          return start <= range.to! && end >= range.from!
        })
      : events

  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <CalendarDaysIcon className="size-5" /> Web shop
          </>
        }
        nav={NAV}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <PageHeader
          title="Team calendar"
          description="Sprints, meetings, releases and time off of the web shop team."
        >
          <div className="flex items-center gap-2">
            <DateRangePicker
              label="Filter by period"
              range={range}
              today={NOW.slice(0, 10)}
              onRangeChange={(next) => {
                setRange(next)
                if (next.from && next.to) setDate(next.from)
              }}
            />
            {range.from && (
              <Button variant="ghost" size="sm" onClick={() => setRange({})}>
                Show all
              </Button>
            )}
          </div>
        </PageHeader>
        <EventCalendar
          events={filtered}
          now={NOW}
          date={date}
          onDateChange={setDate}
          view={view}
          onViewChange={setView}
          onEventClick={(event) => setOpen(event as TeamEvent)}
          onSlotClick={(slot) => {
            setDate(slot.date)
            if (slot.allDay && view === "month") setView("week")
          }}
        />
      </main>
      <Sheet open={!!open} onOpenChange={(next) => !next && setOpen(undefined)}>
        <SheetContent>
          {open && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-full"
                    style={{ background: `var(--chart-${open.color ?? 1})` }}
                  />
                  {open.title}
                </SheetTitle>
                <SheetDescription>
                  {open.description ?? "No description."}
                </SheetDescription>
              </SheetHeader>
              <dl className="flex flex-col gap-3 px-4 text-sm">
                <div className="flex gap-2">
                  <dt>
                    <ClockIcon
                      aria-label="When"
                      className="size-4 text-muted-foreground"
                    />
                  </dt>
                  <dd>{describeTime(open)}</dd>
                </div>
                {open.location && (
                  <div className="flex gap-2">
                    <dt>
                      <MapPinIcon
                        aria-label="Where"
                        className="size-4 text-muted-foreground"
                      />
                    </dt>
                    <dd>{open.location}</dd>
                  </div>
                )}
              </dl>
              {open.attendees && (
                <div className="flex flex-col gap-2 px-4">
                  <h3 className="text-xs font-medium text-muted-foreground">
                    Attendees
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {open.attendees.map((key) => (
                      <li key={key} className="flex items-center gap-2 text-sm">
                        <UserAvatar {...team[key]} className="size-6" />
                        {team[key].name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
