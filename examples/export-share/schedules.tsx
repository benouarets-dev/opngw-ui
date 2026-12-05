"use client"

import * as React from "react"

import {
  type ReportSchedule,
  ScheduledReports,
} from "@/components/opngw/export-share"

/** The scheduled-reports settings on their own, e.g. on a dashboard's settings page. */
export default function ExportShareSchedules() {
  const [schedules, setSchedules] = React.useState<ReportSchedule[]>([
    {
      id: "daily-ops",
      name: "Daily operations",
      frequency: "daily",
      day: 1,
      time: "07:30",
      timeZone: "UTC",
      format: "png",
      recipients: ["oncall@example.com"],
      enabled: true,
    },
    {
      id: "monthly-board",
      name: "Board pack",
      frequency: "monthly",
      day: 3,
      time: "09:00",
      timeZone: "Europe/Berlin",
      format: "pdf",
      recipients: ["board@example.com", "cfo@example.com", "ceo@example.com"],
      enabled: false,
    },
  ])
  return (
    <ScheduledReports
      className="w-full max-w-2xl"
      schedules={schedules}
      onChange={setSchedules}
      timeZone="Europe/Berlin"
    />
  )
}
