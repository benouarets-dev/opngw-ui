"use client"

import { toast } from "sonner"

import { BlockEditor } from "@/components/opngw/block-editor"

import {
  LAUNCH_PAGE,
  LAUNCH_PAGE_META,
  previewLink,
  searchPages,
  uploadImage,
} from "./content"

/**
 * A launch plan as a Notion-style page: cover, icon, headings, a callout, to-dos, columns, a
 * table, code, toggles and a bookmark. Type `/` for blocks, `@` for pages, select text for the
 * toolbar, and drag blocks by their handle.
 */
export default function BlockEditorDemo() {
  return (
    <BlockEditor
      defaultValue={LAUNCH_PAGE}
      defaultPage={LAUNCH_PAGE_META}
      onUploadImage={uploadImage}
      onMentionSearch={searchPages}
      onMentionClick={(id) => toast(`Open page ${id}`)}
      onLinkPreview={previewLink}
      onComment={({ text }) => toast(`Comment on “${text}”`)}
      className="w-full overflow-hidden rounded-xl border"
    />
  )
}
