"use client"

import * as React from "react"

import { AccountSubscriptions } from "@/components/opngw/storefront-account"
import { INTERVALS, SUBSCRIPTIONS } from "@/examples/storefront"

/** Subscriptions alone: pause, resume, skip, change frequency and cancel with a reason. */
export default function SubscriptionsExample() {
  const [subs, setSubs] = React.useState(SUBSCRIPTIONS)
  const [log, setLog] = React.useState("")
  const patch = (id: string, p: Partial<(typeof subs)[number]>) =>
    setSubs((l) => l.map((s) => (s.id === id ? { ...s, ...p } : s)))
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AccountSubscriptions
        subscriptions={subs}
        intervals={INTERVALS}
        onIntervalChange={(id, interval) => patch(id, { interval })}
        onPause={(id) => patch(id, { status: "paused" })}
        onResume={(id) => patch(id, { status: "active" })}
        onSkip={(id) => patch(id, { skipped: true })}
        onCancel={(id, reason) => {
          patch(id, { status: "cancelled" })
          setLog(`Cancelled: ${reason}`)
        }}
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {log}
      </p>
    </div>
  )
}
