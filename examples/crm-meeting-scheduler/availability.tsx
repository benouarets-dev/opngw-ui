"use client"

import * as React from "react"

import { AvailabilitySettings } from "@/components/opngw/crm-meeting-scheduler"
import { AVAILABILITY } from "@/examples/crm"

/** The owner's side: weekly hours with several ranges, meeting lengths, buffer, notice, window and time zone. */
export default function CrmMeetingSchedulerAvailability() {
  const [value, setValue] = React.useState(AVAILABILITY)
  return (
    <AvailabilitySettings
      className="w-full max-w-2xl"
      value={value}
      onChange={setValue}
      link="https://meet.lumen.example/avery-holt/intro"
    />
  )
}
