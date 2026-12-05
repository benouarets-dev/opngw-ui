"use client"

import { SelectBox } from "@/components/opngw/select-box"
import { resourceKinds } from "@/examples/standard"

/** Small, default and large; invalid; disabled. */
export default function SelectBoxStates() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <SelectBox aria-label="Small" size="sm" options={resourceKinds} />
      <SelectBox aria-label="Default" options={resourceKinds} />
      <SelectBox aria-label="Large" size="lg" options={resourceKinds} />
      <SelectBox aria-label="Invalid" aria-invalid options={resourceKinds} />
      <SelectBox
        aria-label="Disabled"
        disabled
        options={resourceKinds}
        defaultValue="app"
      />
    </div>
  )
}
