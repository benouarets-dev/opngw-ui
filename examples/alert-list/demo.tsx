"use client"

import * as React from "react"

import { AlertList } from "@/components/opngw/alert-list"

import { ALERTS, NOW, securityClock } from "../security"

/** Two weeks of alerts with search, status and severity filters; click a row to select it. */
export default function AlertListDemo() {
  const [selected, setSelected] = React.useState<string>()
  return (
    <AlertList
      className="w-full"
      alerts={ALERTS}
      pageSize={10}
      selectedId={selected}
      onSelect={(a) => setSelected(a.id)}
      now={securityClock}
      initialNow={NOW}
    />
  )
}
