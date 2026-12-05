"use client"

import * as React from "react"

import type { CmsEntry } from "@/components/opngw/cms-shared"
import { applyBulk, EntryList } from "@/components/opngw/entry-list"
import { CMS_ENTRIES, CMS_LOCALES, CMS_NOW, CMS_TYPES } from "@/examples/cms"

/**
 * Blog posts in English and German: switch the locale, filter by status, apply a saved view, pick
 * columns from the schema, select rows and publish, unpublish, archive or delete them in bulk.
 */
export default function EntryListDemo() {
  const [entries, setEntries] = React.useState<CmsEntry[]>(CMS_ENTRIES)
  const [log, setLog] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-2">
      <EntryList
        type={CMS_TYPES[0]}
        entries={entries.filter((e) => e.typeId === "posts")}
        locales={CMS_LOCALES.slice(0, 2)}
        defaultViews={[
          { id: "drafts", name: "Drafts", status: "draft" },
          { id: "scheduled", name: "Scheduled", status: "scheduled" },
          { id: "mara", name: "By Mara", author: "u1" },
          { id: "missing", name: "Needs translation", untranslated: true },
        ]}
        defaultColumns={["category", "readingTime", "featured"]}
        onOpen={(entry) => setLog(`Open ${entry.title}`)}
        onCreate={() => setLog("Create entry")}
        onBulk={(action, ids) => {
          setEntries((list) => applyBulk(list, action, ids, CMS_NOW))
          setLog(`${action}: ${ids.length} entries`)
        }}
      />
      <p role="status" className="text-sm text-muted-foreground">
        {log}
      </p>
    </div>
  )
}
