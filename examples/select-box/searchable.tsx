"use client"

import * as React from "react"

import { SelectBox } from "@/components/opngw/select-box"
import { regions } from "@/examples/standard"

/** A search field filters by label, description and keywords; controlled value. */
export default function SelectBoxSearchable() {
  const [value, setValue] = React.useState<string | null>("ap-northeast")
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SelectBox
        aria-label="Region"
        options={regions}
        value={value}
        onValueChange={setValue}
        searchable
        clearable
        labels={{ search: "Search regions…" }}
      />
      <p className="text-xs text-muted-foreground">
        Value: <code>{value ?? "null"}</code>
      </p>
    </div>
  )
}
