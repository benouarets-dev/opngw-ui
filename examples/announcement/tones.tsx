"use client"

import { TriangleAlertIcon } from "lucide-react"

import { AnnouncementBanner } from "@/components/opngw/announcement"

/** The tones: default, primary, info, warning and gradient. */
export default function AnnouncementTones() {
  return (
    <div className="flex w-full flex-col gap-3 [&>*]:rounded-lg [&>*]:border">
      <AnnouncementBanner>
        Scheduled maintenance on Sunday, 02:00 UTC.
      </AnnouncementBanner>
      <AnnouncementBanner tone="primary" href="#">
        Try the new CLI: opngw dev runs your app locally.
      </AnnouncementBanner>
      <AnnouncementBanner tone="info" href="#" linkLabel="Read the guide">
        Read replicas are now available for SQLite.
      </AnnouncementBanner>
      <AnnouncementBanner tone="warning" icon={TriangleAlertIcon}>
        The v0 API is removed on 1 March 2027.
      </AnnouncementBanner>
      <AnnouncementBanner tone="gradient" href="#">
        Dashboards pro are here.
      </AnnouncementBanner>
    </div>
  )
}
