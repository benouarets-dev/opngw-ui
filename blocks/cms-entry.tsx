"use client"

import * as React from "react"

import { EntryEditor } from "@/components/opngw/entry-editor"
import { renderMarkdown } from "@/components/opngw/markdown-editor"
import { SeoPanel, type SeoValue } from "@/components/opngw/seo-panel"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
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
import { CmsShell } from "@/examples/cms-shell"

/**
 * One blog post in the editor: every field type with a repeater and a dynamic zone, publish and
 * schedule, version history with diff and restore, autosave, presence, a live split preview and
 * the SEO tab with search and social previews.
 */
export default function CmsEntryBlock() {
  const [locale, setLocale] = React.useState("en")
  const entry = CMS_ENTRIES.find((e) => e.id === `post-1-${locale}`)!
  const [seo, setSeo] = React.useState<SeoValue>({
    title: String(
      (entry.data.seo as { metaTitle?: string })?.metaTitle ?? entry.title
    ),
    description: String(
      (entry.data.seo as { metaDescription?: string })?.metaDescription ?? ""
    ),
    slug: `journal/${entry.slug}`,
    focusKeyword: "preview environments",
    image: entry.cover,
    schemaType: "Article",
  })
  return (
    <CmsShell active="entries">
      <UnderlineTabs defaultValue="content" className="gap-4">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="content">Content</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="seo">SEO</UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="content">
          <EntryEditor
            key={entry.id}
            type={CMS_TYPES[0]}
            entry={entry}
            versions={cmsVersions(entry)}
            locales={CMS_LOCALES.slice(0, 2)}
            onLocaleChange={setLocale}
            presence={[CMS_PEOPLE[1], CMS_PEOPLE[2]]}
            now={() => CMS_NOW}
            onAutosave={fakeSave}
            previewHref="#preview"
            context={{
              media: CMS_MEDIA,
              folders: CMS_FOLDERS,
              relations: CMS_RELATIONS,
              onUpload: simulateUpload,
            }}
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
                  <h2 className="text-2xl font-semibold">{current.title}</h2>
                  <p className="text-muted-foreground">
                    {String(current.data.excerpt ?? "")}
                  </p>
                  <div className="flex flex-col gap-2 text-sm">
                    {renderMarkdown(String(current.data.body ?? ""))}
                  </div>
                </article>
              )
            }}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="seo">
          <SeoPanel
            value={seo}
            onChange={setSeo}
            className="w-full max-w-5xl"
            site={{ name: "Northwind", url: "https://northwind.example" }}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </CmsShell>
  )
}
