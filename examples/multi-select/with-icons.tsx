"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { scopes } from "@/examples/standard"

/** Grouped permissions with icons, in the list and in the chips. */
export default function MultiSelectWithIcons() {
  return (
    <MultiSelect
      aria-label="Token scopes"
      options={scopes}
      defaultValue={["apps:read", "logs:read"]}
      labels={{ placeholder: "Choose scopes" }}
      className="max-w-sm"
    />
  )
}
