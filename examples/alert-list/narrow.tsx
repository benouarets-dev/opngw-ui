"use client"

import * as React from "react"

import { AlertList } from "@/components/opngw/alert-list"

import { ALERTS, NOW, securityClock } from "../security"

/**
 * Below 42rem of its own width (a phone, a side panel) the table turns into a card per alert:
 * severity, status and time on top, the scenario, then source and event count. The breakpoint is
 * a container query, so the list adapts wherever it is placed.
 */
export default function AlertListNarrow() {
  const [selected, setSelected] = React.useState<string>()
  return (
    <AlertList
      className="w-full max-w-sm"
      alerts={ALERTS}
      pageSize={5}
      selectedId={selected}
      onSelect={(a) => setSelected(a.id)}
      now={securityClock}
      initialNow={NOW}
    />
  )
}
