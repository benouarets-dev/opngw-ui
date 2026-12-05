"use client"

import * as React from "react"

import { RefreshPicker } from "@/components/opngw/refresh-picker"

/**
 * German labels and intervals, off at first; refreshing takes a second and shows the spinning
 * state meanwhile.
 */
export default function RefreshPickerGerman() {
  const [seconds, setSeconds] = React.useState(0)
  const [refreshing, setRefreshing] = React.useState(false)
  const [last, setLast] = React.useState<string>()
  const refresh = React.useCallback(() => {
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      setLast(new Date().toLocaleTimeString("de"))
    }, 1000)
  }, [])
  return (
    <div className="flex flex-col items-start gap-3">
      <RefreshPicker
        value={seconds}
        onValueChange={setSeconds}
        onRefresh={refresh}
        refreshing={refreshing}
        intervals={[
          { seconds: 0, label: "Aus" },
          { seconds: 15, label: "15 Sek." },
          { seconds: 60, label: "1 Min." },
          { seconds: 900, label: "15 Min." },
        ]}
        labels={{
          refresh: "Jetzt aktualisieren",
          interval: "Automatisch aktualisieren",
          live: "Live",
          paused: "Pausiert",
          refreshing: "Wird aktualisiert …",
        }}
      />
      <p role="status" className="text-xs text-muted-foreground tabular-nums">
        {last ? `Zuletzt aktualisiert um ${last}` : "Noch nicht aktualisiert"}
      </p>
    </div>
  )
}
