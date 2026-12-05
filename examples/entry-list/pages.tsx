"use client"

import { EntryList } from "@/components/opngw/entry-list"
import { CMS_ENTRIES, CMS_TYPES } from "@/examples/cms"

/** Pages as links (`hrefFor`), without a locale switcher, five per page. */
export default function EntryListPages() {
  return (
    <EntryList
      className="w-full"
      type={CMS_TYPES[1]}
      entries={CMS_ENTRIES.filter((e) => e.typeId === "pages")}
      pageSize={5}
      hrefFor={(entry) => `#${entry.id}`}
    />
  )
}
