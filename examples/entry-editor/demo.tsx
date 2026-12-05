"use client"

import * as React from "react"

import { EntryEditor } from "@/components/opngw/entry-editor"
import {
  CMS_ENTRIES,
  CMS_FOLDERS,
  CMS_LOCALES,
  CMS_MEDIA,
  CMS_NOW,
  CMS_PEOPLE,
  CMS_RELATIONS,
  CMS_TYPES,
  cmsVersions,
  fakeSave,
  simulateUpload,
} from "@/examples/cms"

/**
 * A blog post with every field type: a repeater (sources) and a dynamic zone (quote, image, call
 * to action) to add, reorder and collapse. The sidebar publishes, schedules and unpublishes; the
 * history compares versions field by field and restores one. Edits autosave; Jonas is editing too.
 */
export default function EntryEditorDemo() {
  const [locale, setLocale] = React.useState("en")
  const entry = CMS_ENTRIES.find((e) => e.id === `post-1-${locale}`)!
  return (
    <EntryEditor
      key={entry.id}
      className="w-full"
      type={CMS_TYPES[0]}
      entry={entry}
      versions={cmsVersions(entry)}
      locales={CMS_LOCALES.slice(0, 2)}
      onLocaleChange={setLocale}
      presence={[CMS_PEOPLE[1]]}
      now={() => CMS_NOW}
      onAutosave={fakeSave}
      previewHref="#preview"
      context={{
        media: CMS_MEDIA,
        folders: CMS_FOLDERS,
        relations: CMS_RELATIONS,
        onUpload: simulateUpload,
      }}
    />
  )
}
