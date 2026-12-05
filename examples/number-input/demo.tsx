"use client"

import { NumberInput } from "@/components/opngw/number-input"

/** Hold − or + to repeat; Shift+Arrow steps by 10; a unit and bounds. */
export default function NumberInputDemo() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <NumberInput aria-label="Replicas" defaultValue={2} min={1} max={20} />
      <NumberInput
        aria-label="Memory"
        defaultValue={512}
        min={128}
        max={16384}
        step={128}
        unit="MB"
      />
      <NumberInput
        aria-label="Price"
        defaultValue={1299.5}
        step={0.5}
        min={0}
        locale="de-DE"
        format={{ minimumFractionDigits: 2 }}
        unit="€"
      />
    </div>
  )
}
