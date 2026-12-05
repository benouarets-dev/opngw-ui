import { AlertDetail } from "@/components/opngw/alert-detail"

import { ALERTS, alertDetail, DECISIONS, NOW } from "../security"

const alert = ALERTS.find((a) => a.status === "remediated") ?? ALERTS[1]
const { events } = alertDetail(alert)

/**
 * A remediated alert for a viewer, on the server: its events and decisions without log lines or
 * payload, and no ban, allowlist or delete actions.
 */
export default function AlertDetailReadOnly() {
  return (
    <AlertDetail
      className="w-full"
      alert={alert}
      events={events}
      decisions={DECISIONS.filter((d) => d.alertId === alert.id)}
      initialNow={NOW}
    />
  )
}
