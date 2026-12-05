"use client"

import * as React from "react"

import {
  type NotificationRule,
  SecurityNotifications,
} from "@/components/opngw/security-notifications"

import { NOTIFICATION_EVENTS, testNotification } from "../security"

/**
 * No notification rules yet: the empty state and the editor for the first rule; a saved rule can
 * send a test right away.
 */
export default function SecurityNotificationsEmpty() {
  const [rules, setRules] = React.useState<NotificationRule[]>([])
  return (
    <SecurityNotifications
      className="w-full"
      rules={rules}
      eventTypes={NOTIFICATION_EVENTS}
      onTest={testNotification}
      onToggle={(id, enabled) =>
        setRules((r) => r.map((x) => (x.id === id ? { ...x, enabled } : x)))
      }
      onDelete={(id) => setRules((r) => r.filter((x) => x.id !== id))}
      onSave={(rule) =>
        setRules((r) =>
          rule.id
            ? r.map((x) => (x.id === rule.id ? { ...x, ...rule, id: x.id } : x))
            : [...r, { ...rule, id: `n-${r.length + 1}` }]
        )
      }
    />
  )
}
