"use client"

import { HelpCategoryPage } from "@/components/opngw/knowledge-base"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

/** A category page with sections, excerpts and the other categories on the side. */
export default function KnowledgeBaseCategoryPage() {
  return (
    <HelpCategoryPage
      category={HELP_CATEGORIES[0]}
      categories={HELP_CATEGORIES}
      articles={HELP_ARTICLES}
      className="w-full"
    />
  )
}
