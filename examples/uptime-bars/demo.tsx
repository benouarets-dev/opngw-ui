"use client"

import { UptimeBars } from "@/components/opngw/uptime-bars"

import { uptimeDays } from "../dashboards"

/** 90 days of a service on a status page, with an outage and two degraded days. */
export default function UptimeBarsDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <UptimeBars label="API" days={uptimeDays} />
      <UptimeBars
        label="Storage"
        days={uptimeDays.map((d) =>
          d.status === "none" ? d : { date: d.date, status: "up", uptime: 1 }
        )}
      />
    </div>
  )
}
