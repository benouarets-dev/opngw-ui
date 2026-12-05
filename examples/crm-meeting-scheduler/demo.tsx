"use client"

import * as React from "react"

import {
  type Booking,
  MeetingBookingPage,
} from "@/components/opngw/crm-meeting-scheduler"
import { AVAILABILITY, BUSY, ME, NOW } from "@/examples/crm"

/** The public booking page: pick a length, a day and a time (in your time zone), fill in the form and book. */
export default function CrmMeetingSchedulerDemo() {
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const busy = [
    ...BUSY,
    ...bookings.map((b) => ({ start: b.start, end: b.end })),
  ]
  return (
    <MeetingBookingPage
      className="w-full"
      host={{ name: ME.name, email: ME.email, title: ME.title }}
      title="Lumen Cloud intro call"
      description="A short call about your edge and gateway setup."
      availability={AVAILABILITY}
      busy={busy}
      now={NOW}
      onBook={async (b) => {
        await new Promise((r) => setTimeout(r, 300))
        setBookings((l) => [...l, b])
      }}
    />
  )
}
