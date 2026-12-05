"use client"

import * as React from "react"

import { RefreshPicker } from "@/components/opngw/refresh-picker"

/** Auto-refresh every 10 seconds; the count goes up on each refresh. */
export default function RefreshPickerDemo() {
  const [seconds, setSeconds] = React.useState(10)
  const [count, setCount] = React.useState(0)
  const refresh = React.useCallback(() => setCount((n) => n + 1), [])
  return (
    <div className="flex flex-col items-start gap-3">
      <RefreshPicker
        value={seconds}
        onValueChange={setSeconds}
        onRefresh={refresh}
      />
      <p className="text-xs text-muted-foreground tabular-nums">
        Refreshed {count} times
      </p>
    </div>
  )
}
