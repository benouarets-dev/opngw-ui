"use client"

import * as React from "react"

import { MultiSelect } from "@/components/opngw/multi-select"
import { scopes } from "@/examples/standard"

/** A search field over the options; controlled, the value is printed below. */
export default function MultiSelectSearchable() {
  const [value, setValue] = React.useState<string[]>(["db:read"])
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <MultiSelect
        aria-label="Token scopes"
        options={scopes}
        value={value}
        onValueChange={setValue}
        searchable
        labels={{ search: "Search scopes…" }}
      />
      <p className="text-xs text-muted-foreground">
        Value: <code>{JSON.stringify(value)}</code>
      </p>
    </div>
  )
}
