"use client"

import {
  CircleAlertIcon,
  CircleCheckIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { AnnouncementBanner } from "@/components/opngw/announcement"
import { Button } from "@/components/ui/button"

/** The tones: neutral, primary, info, success, warning, danger and gradient, one with actions. */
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
      <AnnouncementBanner tone="success" icon={CircleCheckIcon}>
        Your domain shop.example.com is verified and serving traffic.
      </AnnouncementBanner>
      <AnnouncementBanner tone="warning" icon={TriangleAlertIcon}>
        The v0 API is removed on 1 March 2027.
      </AnnouncementBanner>
      <AnnouncementBanner
        tone="danger"
        icon={CircleAlertIcon}
        actions={
          <Button size="xs" variant="outline">
            Update payment
          </Button>
        }
        onDismiss={() => {}}
      >
        The last payment failed. Builds pause on 12 December.
      </AnnouncementBanner>
      <AnnouncementBanner tone="gradient" href="#">
        Dashboards pro are here.
      </AnnouncementBanner>
    </div>
  )
}
