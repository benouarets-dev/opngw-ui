"use client"

import { toast } from "sonner"

import { HelpCenterHome } from "@/components/opngw/knowledge-base"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

/** The compact variant: title and search in one row, categories as rows, no contact box. */
export default function KnowledgeBaseCompact() {
  return (
    <HelpCenterHome
      variant="compact"
      categoryLayout="rows"
      categories={HELP_CATEGORIES}
      articles={HELP_ARTICLES.filter((a) => a.visibility === "public")}
      onOpenArticle={(a) => toast(`Open “${a.title}”`)}
      className="w-full"
    />
  )
}
