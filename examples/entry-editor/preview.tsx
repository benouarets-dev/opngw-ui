"use client"

import { EntryEditor } from "@/components/opngw/entry-editor"
import { renderMarkdown } from "@/components/opngw/markdown-editor"
import {
  CMS_ENTRIES,
  CMS_MEDIA,
  CMS_NOW,
  CMS_RELATIONS,
  CMS_TYPES,
  cmsVersions,
} from "@/examples/cms"

/** The split-pane live preview: the article renders from the data while you type. */
export default function EntryEditorPreview() {
  const entry = CMS_ENTRIES.find((e) => e.id === "post-3-en")!
  return (
    <EntryEditor
      className="w-full"
      type={CMS_TYPES[0]}
      entry={entry}
      versions={cmsVersions(entry)}
      now={() => CMS_NOW}
      defaultPreviewOpen
      context={{ media: CMS_MEDIA, relations: CMS_RELATIONS }}
      renderPreview={(current) => {
        const cover = CMS_MEDIA.find((m) => m.id === current.data.cover)
        return (
          <article className="flex flex-col gap-3 p-4">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.url}
                alt={cover.alt ?? ""}
                className="aspect-video w-full rounded-lg object-cover"
              />
            ) : null}
            <p className="text-xs font-medium tracking-wide text-primary uppercase">
              {String(current.data.category ?? "")}
            </p>
            <h2 className="text-2xl font-semibold">{current.title}</h2>
            <p className="text-muted-foreground">
              {String(current.data.excerpt ?? "")}
            </p>
            <div className="prose-sm flex flex-col gap-2 text-sm">
              {renderMarkdown(String(current.data.body ?? ""))}
            </div>
          </article>
        )
      }}
    />
  )
}
