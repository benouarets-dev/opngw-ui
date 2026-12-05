"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { searchRepositories } from "@/examples/standard"

/** Options from `onSearch` (a fake 400 ms server); chosen ones keep their labels. */
export default function MultiSelectAsync() {
  return (
    <MultiSelect
      aria-label="Repositories"
      onSearch={searchRepositories}
      labels={{
        placeholder: "Watch repositories",
        search: "Search repositories…",
      }}
      className="max-w-sm"
    />
  )
}
