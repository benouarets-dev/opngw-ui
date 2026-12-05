"use client"

import * as React from "react"

import { SectionPicker } from "@/components/opngw/section-picker"
import { SECTION_CATALOG } from "@/examples/sections"

/** Live thumbnails of every section variant; choosing one reports the type, variant and props. */
export default function SectionPickerDemo() {
  const [last, setLast] = React.useState<string>()
  return (
    <div className="flex w-full flex-col gap-3">
      <SectionPicker
        catalog={SECTION_CATALOG}
        onInsert={(type, variant) => setLast(`${type} · ${variant}`)}
        className="h-[36rem] [&>div:last-child]:overflow-y-auto"
      />
      <p role="status" className="text-sm text-muted-foreground">
        {last ? `Inserted ${last}` : "Choose a section to insert."}
      </p>
    </div>
  )
}
