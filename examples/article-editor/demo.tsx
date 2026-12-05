"use client"

import { toast } from "sonner"

import { ArticleEditor } from "@/components/opngw/article-editor"
import {
  ARTICLE_DRAFT,
  ARTICLE_VERSIONS,
  HELP_CATEGORIES,
} from "@/examples/support"

/**
 * Writes a help centre article in the block editor (type / for blocks) with category, section,
 * visibility, labels, promotion and the version history with Restore.
 */
export default function ArticleEditorDemo() {
  return (
    <ArticleEditor
      defaultValue={ARTICLE_DRAFT}
      categories={HELP_CATEGORIES}
      versions={ARTICLE_VERSIONS}
      onSaveDraft={(d) => toast(`Draft saved: ${d.title}`)}
      onPublish={(d) => toast(`Published for ${d.visibility}`)}
      onRestore={(v) => toast(`Restore ${v}`)}
      className="w-full"
    />
  )
}
