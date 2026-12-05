"use client"

import { SearchField } from "@/components/opngw/search-field"

/** The toolbar search; `/` focuses it and the `view` parameter survives a search. */
export default function SearchFieldDemo() {
  return (
    <div className="flex w-full max-w-md">
      <SearchField placeholder="Search applications…" keep={{ view: "grid" }} />
    </div>
  )
}
