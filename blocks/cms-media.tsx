"use client"

import * as React from "react"

import type { CmsMedia } from "@/components/opngw/cms-shared"
import { MediaLibrary } from "@/components/opngw/media-library"
import { PageHeader } from "@/components/opngw/page-header"
import { CMS_FOLDERS, CMS_MEDIA, simulateUpload } from "@/examples/cms"
import { CmsShell } from "@/examples/cms-shell"

/**
 * The media library: folders, search and type filter, uploads with progress (button or drop),
 * and the details sheet with alt text, focal point, 16:9 / 1:1 / 4:5 crops and usage.
 */
export default function CmsMediaBlock() {
  const [media, setMedia] = React.useState<CmsMedia[]>(CMS_MEDIA)
  const put = (item: CmsMedia) =>
    setMedia((list) =>
      list.some((m) => m.id === item.id)
        ? list.map((m) => (m.id === item.id ? item : m))
        : [item, ...list]
    )
  const missing = media.filter((m) => m.kind === "image" && !m.alt).length
  return (
    <CmsShell active="media">
      <PageHeader
        title="Media"
        description={`${media.length} files · ${missing} images without alt text`}
      />
      <MediaLibrary
        media={media}
        folders={CMS_FOLDERS}
        onChange={put}
        onUpload={(file, options) => simulateUpload(file, options).then(put)}
        onDelete={(m) => setMedia((list) => list.filter((x) => x.id !== m.id))}
        className="min-h-[36rem]"
      />
    </CmsShell>
  )
}
