"use client"

import { MeetingBookingPage } from "@/components/opngw/crm-meeting-scheduler"
import { AVAILABILITY, BUSY, NOW, USERS } from "@/examples/crm"

/** Stacked for a narrow embed, 12-hour times, the invitee in New York, one meeting length and custom questions. */
export default function CrmMeetingSchedulerStacked() {
  return (
    <MeetingBookingPage
      className="w-full max-w-xl"
      layout="stacked"
      timeFormat="12"
      host={{
        name: USERS[1]!.name,
        email: USERS[1]!.email,
        title: USERS[1]!.title,
      }}
      title="Enterprise demo"
      availability={{ ...AVAILABILITY, durations: [45] }}
      busy={BUSY}
      now={NOW}
      defaultTimeZone="America/New_York"
      questions={[
        { key: "name", label: "Your name", required: true },
        { key: "email", label: "Work email", type: "email", required: true },
        { key: "seats", label: "How many engineers?" },
      ]}
      onBook={() => {}}
    />
  )
}
