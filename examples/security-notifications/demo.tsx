"use client"

import * as React from "react"

import { SecurityNotifications } from "@/components/opngw/security-notifications"

import {
  NOTIFICATION_EVENTS,
  NOTIFICATION_RULES,
  testNotification,
} from "../security"

/** Slack, email and webhook rules per event type; "Send test" shows the delivery result. */
export default function SecurityNotificationsDemo() {
  const [rules, setRules] = React.useState(NOTIFICATION_RULES)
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
