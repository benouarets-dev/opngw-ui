"use client"

import * as React from "react"

import type { CmsEntry } from "@/components/opngw/cms-shared"
import { applyBulk, EntryList } from "@/components/opngw/entry-list"
import { CMS_ENTRIES, CMS_LOCALES, CMS_NOW, CMS_TYPES } from "@/examples/cms"

/** Products as a grid of cards with their cover images; German first. */
export default function EntryListGrid() {
  const [entries, setEntries] = React.useState<CmsEntry[]>(
    CMS_ENTRIES.filter((e) => e.typeId === "products")
  )
  return (
    <EntryList
      className="w-full"
      type={CMS_TYPES[2]}
      entries={entries}
      locales={CMS_LOCALES.slice(0, 2)}
      defaultLocale="de"
      defaultLayout="grid"
      pageSize={8}
      onBulk={(action, ids) =>
        setEntries((list) => applyBulk(list, action, ids, CMS_NOW))
      }
    />
  )
}
