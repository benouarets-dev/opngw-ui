"use client"

import { toast } from "sonner"

import { ArticleEditor } from "@/components/opngw/article-editor"
import { HELP_CATEGORIES } from "@/examples/support"

/**
 * A new internal article from scratch: empty title, excerpt and body with their placeholders, no
 * labels and no version history yet.
 */
export default function ArticleEditorNewArticle() {
  return (
    <ArticleEditor
      defaultValue={{
        title: "",
        excerpt: "",
        content: { type: "doc", content: [{ type: "paragraph" }] },
        categoryId: HELP_CATEGORIES[0]!.id,
        visibility: "internal",
        tags: [],
        promoted: false,
        feedback: false,
      }}
      categories={HELP_CATEGORIES}
      onSaveDraft={() => toast("Draft saved")}
      onPublish={(d) => toast(`Published for ${d.visibility}`)}
      className="w-full"
    />
  )
}
