"use client"

import { SelectBox } from "@/components/opngw/select-box"
import { resourceKinds } from "@/examples/standard"

/** Options with Lucide icons and descriptions; the chosen icon shows in the trigger. */
export default function SelectBoxWithIcons() {
  return (
    <SelectBox
      aria-label="Resource"
      options={resourceKinds}
      defaultValue="database"
      className="max-w-xs"
    />
  )
}
