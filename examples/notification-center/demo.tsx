"use client"

import { NotificationCenter } from "@/components/opngw/notification-center"
import { notifications } from "@/examples/gaps"

export default function NotificationCenterDemo() {
  return <NotificationCenter notifications={notifications} settingsHref="#" />
}
