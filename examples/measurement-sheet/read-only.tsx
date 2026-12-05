import { MeasurementSheet } from "@/components/opngw/measurement-sheet"
import { rooms } from "@/examples/trades"

/**
 * An approved measurement opened later: `readOnly` shows the formulas and their results without
 * inputs, add or remove buttons, and keeps the summary over all rooms.
 */
export default function MeasurementSheetReadOnly() {
  return <MeasurementSheet rooms={rooms} readOnly className="w-full" />
}
