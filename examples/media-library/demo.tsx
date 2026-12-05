"use client"

import * as React from "react"

import type { CmsMedia } from "@/components/opngw/cms-shared"
import { MediaLibrary } from "@/components/opngw/media-library"
import { CMS_FOLDERS, CMS_MEDIA, simulateUpload } from "@/examples/cms"

/**
 * The library with folders, search and type filter. Open a file for its details: alt text,
 * caption, credits, the focal point and crops for 16:9, 1:1 and 4:5. Uploads (button or drop)
 * show their progress.
 */
export default function MediaLibraryDemo() {
  const [media, setMedia] = React.useState<CmsMedia[]>(CMS_MEDIA)
  const put = (item: CmsMedia) =>
    setMedia((list) =>
      list.some((m) => m.id === item.id)
        ? list.map((m) => (m.id === item.id ? item : m))
        : [item, ...list]
    )
  return (
    <MediaLibrary
      className="w-full"
      media={media}
      folders={CMS_FOLDERS}
      onChange={put}
      onUpload={(file, options) => simulateUpload(file, options).then(put)}
      onDelete={(item) =>
        setMedia((list) => list.filter((m) => m.id !== item.id))
      }
    />
  )
}
