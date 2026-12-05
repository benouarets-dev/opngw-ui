"use client"

import * as React from "react"

import type { CmsContentType } from "@/components/opngw/cms-shared"
import { ContentTypeBuilder } from "@/components/opngw/content-type-builder"
import { CMS_TYPES } from "@/examples/cms"

/**
 * The content model of a small site: blog posts with every field type (a repeater and a dynamic
 * zone included), pages, products, authors and the site settings singleton. Edits show up in the
 * schema JSON below.
 */
export default function ContentTypeBuilderDemo() {
  const [types, setTypes] = React.useState<CmsContentType[]>(CMS_TYPES)
  const [saved, setSaved] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-2">
      <ContentTypeBuilder
        types={types}
        onChange={setTypes}
        onSave={(next) =>
          setSaved(
            `Saved ${next.length} content types at ${new Date().toLocaleTimeString("en")}`
          )
        }
      />
      <p role="status" className="text-sm text-muted-foreground">
        {saved}
      </p>
    </div>
  )
}
