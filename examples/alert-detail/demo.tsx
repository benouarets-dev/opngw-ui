"use client"

import * as React from "react"

import { AlertDetail } from "@/components/opngw/alert-detail"
import type { SecurityDecision } from "@/components/opngw/security-format"

import {
  alertDetail,
  DECISIONS,
  FIRST_ALERT,
  NOW,
  securityClock,
} from "../security"

const { events, lines, payload } = alertDetail(FIRST_ALERT)

/** One alert with its events, log lines, payload and decisions; "Ban IP" adds a decision. */
export default function AlertDetailDemo() {
  const [decisions, setDecisions] = React.useState<SecurityDecision[]>(() =>
    DECISIONS.filter((d) => d.alertId === FIRST_ALERT.id)
  )
  return (
    <AlertDetail
      className="w-full"
      alert={FIRST_ALERT}
      events={events}
      logLines={lines}
      payload={payload}
      decisions={decisions}
      now={securityClock}
      initialNow={NOW}
      onBan={({ scope, value, duration }) => {
        const at = securityClock()
        setDecisions((d) => [
          {
            id: `demo-${d.length}`,
            type: "ban",
            scope,
            value,
            origin: "manual",
            scenario: FIRST_ALERT.scenario,
            createdAt: at,
            expiresAt: at + duration,
            alertId: FIRST_ALERT.id,
          },
          ...d,
        ])
      }}
      onAllowlist={() => {}}
      onDelete={() => {}}
      onInspectIp={() => {}}
    />
  )
}
