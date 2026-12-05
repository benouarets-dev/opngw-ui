"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { labelOptions } from "@/examples/standard"

/** Labels that do not exist yet can be created from the search. */
export default function MultiSelectCreatable() {
  return (
    <MultiSelect
      aria-label="Labels"
      options={labelOptions}
      defaultValue={["production"]}
      creatable
      labels={{ placeholder: "Add labels" }}
      className="max-w-sm"
    />
  )
}
