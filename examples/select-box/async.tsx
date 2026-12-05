"use client"

import { SelectBox } from "@/components/opngw/select-box"
import { searchRepositories } from "@/examples/standard"

/** Options come from `onSearch` (a fake 400 ms server), debounced, with a loading row. */
export default function SelectBoxAsync() {
  return (
    <SelectBox
      aria-label="Repository"
      onSearch={searchRepositories}
      labels={{
        placeholder: "Connect a repository",
        search: "Search repositories…",
      }}
      className="max-w-xs"
    />
  )
}
