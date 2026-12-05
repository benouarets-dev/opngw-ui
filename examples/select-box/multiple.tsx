"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { SelectBox } from "@/components/opngw/select-box"
import { regions } from "@/examples/standard"

/** The same options as a single select and, for several values, as a multi-select. */
export default function SelectBoxMultiple() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <SelectBox aria-label="Primary region" options={regions} searchable />
      <MultiSelect
        aria-label="Replica regions"
        options={regions}
        searchable
        labels={{ placeholder: "Replica regions" }}
      />
    </div>
  )
}
