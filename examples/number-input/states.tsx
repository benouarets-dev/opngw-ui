"use client"

import { NumberInput } from "@/components/opngw/number-input"

/** Without buttons, small, invalid and disabled. */
export default function NumberInputStates() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <NumberInput aria-label="Port" defaultValue={8080} stepper={false} />
      <NumberInput aria-label="Small" size="sm" defaultValue={5} />
      <NumberInput aria-label="Invalid" aria-invalid defaultValue={-1} />
      <NumberInput aria-label="Disabled" disabled defaultValue={3} />
    </div>
  )
}
