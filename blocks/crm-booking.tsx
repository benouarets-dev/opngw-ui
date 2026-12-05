"use client"

import * as React from "react"

import {
  type Availability,
  AvailabilitySettings,
  type Booking,
  MeetingBookingPage,
} from "@/components/opngw/crm-meeting-scheduler"
import { PageHeader } from "@/components/opngw/page-header"
import {
  UnderlineTabs,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { AVAILABILITY, BUSY, CrmFrame, ME, NOW } from "@/examples/crm"
import { cn } from "@/lib/utils"

/**
 * Meeting links: the public booking page as invitees see it, and the owner's availability
 * settings next to it; changes to hours, lengths, buffer or notice show up on the booking page
 * at once. Booked meetings block their slots.
 */
export default function CrmBookingBlock() {
  const [availability, setAvailability] =
    React.useState<Availability>(AVAILABILITY)
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [view, setView] = React.useState<"page" | "settings">("page")
  return (
    <CrmFrame current="Meetings">
      <PageHeader
        title="Meetings"
        description={`${bookings.length} booked through your link this session`}
      >
        <UnderlineTabs
          value={view}
          onValueChange={setView}
          className="xl:hidden"
        >
          <UnderlineTabsList aria-label="View">
            <UnderlineTabsTrigger value="page">
              Booking page
            </UnderlineTabsTrigger>
            <UnderlineTabsTrigger value="settings">
              Availability
            </UnderlineTabsTrigger>
          </UnderlineTabsList>
        </UnderlineTabs>
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_34rem]">
        <div className={cn(view !== "page" && "hidden xl:block")}>
          <MeetingBookingPage
            host={{ name: ME.name, email: ME.email, title: ME.title }}
            title="Lumen Cloud intro call"
            description="Bring your current gateway setup; we look at it together."
            availability={availability}
            busy={[
              ...BUSY,
              ...bookings.map((b) => ({ start: b.start, end: b.end })),
            ]}
            now={NOW}
            onBook={(b) => setBookings((l) => [...l, b])}
          />
          {bookings.length > 0 && (
            <ul className="mt-4 divide-y rounded-xl border bg-card text-sm">
              {bookings.map((b) => (
                <li key={b.start} className="flex justify-between px-3 py-2">
                  <span>
                    {b.values.name} · {b.values.email}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {b.start.replace("T", " ").slice(0, 16)} UTC
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div
          className={cn(
            "rounded-2xl border bg-card p-4",
            view !== "settings" && "hidden xl:block"
          )}
        >
          <AvailabilitySettings
            value={availability}
            onChange={setAvailability}
            link="https://meet.lumen.example/avery-holt/intro"
          />
        </div>
      </div>
    </CrmFrame>
  )
}
