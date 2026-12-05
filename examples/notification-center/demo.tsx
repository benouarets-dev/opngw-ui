"use client"

import { NotificationCenter } from "@/components/opngw/notification-center"
import { notifications } from "@/examples/gaps"

/** The bell with unread notifications, filters and a settings link; open it to read. */
export default function NotificationCenterDemo() {
  return <NotificationCenter notifications={notifications} settingsHref="#" />
}
