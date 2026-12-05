"use client"

import { NotificationCenter } from "@/components/opngw/notification-center"

/** Everything read: no count on the bell, "Mark all as read" disabled, German texts. */
export default function NotificationCenterEmpty() {
  return (
    <NotificationCenter
      notifications={[
        {
          id: "1",
          title: "Deployment von shop erfolgreich",
          time: "vor 2 Std.",
          read: true,
        },
      ]}
      labels={{
        title: "Benachrichtigungen",
        open: "Benachrichtigungen, {n} ungelesen",
        unread: "Ungelesen",
        markAllRead: "Alle als gelesen markieren",
        all: "Alle",
        unreadOnly: "Ungelesen",
        empty: "Alles erledigt.",
      }}
    />
  )
}
