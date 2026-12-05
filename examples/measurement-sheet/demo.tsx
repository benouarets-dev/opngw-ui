"use client"

import * as React from "react"

import { MeasurementSheet } from "@/components/opngw/measurement-sheet"
import { rooms } from "@/examples/trades"

/**
 * Type formulas with a decimal comma (`2,5*3,1-0,9*2,1`); the minus button marks a deduction,
 * Enter adds the next line. The summary sums positions over all rooms.
 */
export default function MeasurementSheetDemo() {
  const [result, setResult] = React.useState("")
  return (
    <div className="grid w-full gap-2">
      <MeasurementSheet
        rooms={rooms}
        onExport={(items) =>
          setResult(
            items
              .map((i) => `${i.description}: ${i.quantity} ${i.unit}`)
              .join(" · ")
          )
        }
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {result}
      </p>
    </div>
  )
}
