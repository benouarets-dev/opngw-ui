"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { regions } from "@/examples/standard"

/** Chips collapse to “+n” past three; select all and clear under the list. */
export default function MultiSelectDemo() {
  return (
    <MultiSelect
      aria-label="Regions"
      options={regions}
      defaultValue={["eu-central", "eu-west", "us-east", "ap-northeast"]}
      className="max-w-sm"
    />
  )
}
