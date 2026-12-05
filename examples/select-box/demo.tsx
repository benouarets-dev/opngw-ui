"use client"

import { SelectBox } from "@/components/opngw/select-box"
import { regions } from "@/examples/standard"

/** Regions in groups, one disabled; clearable. */
export default function SelectBoxDemo() {
  return (
    <SelectBox
      aria-label="Region"
      options={regions}
      defaultValue="eu-central"
      clearable
      labels={{ placeholder: "Choose a region" }}
      className="max-w-xs"
    />
  )
}
