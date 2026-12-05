"use client"

import * as React from "react"

import { MediaLibrary } from "@/components/opngw/media-library"
import { CMS_FOLDERS, CMS_MEDIA } from "@/examples/cms"

/** Inline single selection in the list layout, starting in the Logos folder (no uploads). */
export default function MediaLibrarySingle() {
  const [selected, setSelected] = React.useState<string[]>([])
  return (
    <MediaLibrary
      className="w-full"
      media={CMS_MEDIA}
      folders={CMS_FOLDERS}
      selection="single"
      selected={selected}
      onSelectedChange={setSelected}
      defaultFolder="brand"
      defaultLayout="list"
    />
  )
}
