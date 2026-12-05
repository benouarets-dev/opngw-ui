"use client"

import * as React from "react"

import { SelectBox, type SelectOption } from "@/components/opngw/select-box"
import { labelOptions } from "@/examples/standard"

/** Typing a label that does not exist offers “Create …”; `onCreate` shapes the new option. */
export default function SelectBoxCreatable() {
  const [created, setCreated] = React.useState<string[]>([])
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SelectBox
        aria-label="Environment label"
        options={labelOptions}
        creatable
        onCreate={(label): SelectOption => {
          const value = label.toLowerCase().replace(/\s+/g, "-")
          setCreated((list) => [...list, value])
          return { value, label: value }
        }}
        labels={{ placeholder: "Pick or create a label" }}
      />
      {created.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Created: {created.join(", ")}
        </p>
      )}
    </div>
  )
}
