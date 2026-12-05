"use client"

import { toast } from "sonner"

import { HelpArticleView } from "@/components/opngw/knowledge-base"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

/**
 * An article with its table of contents (scroll-spy), “Was this helpful?” — answer No to pick a
 * reason — and related articles.
 */
export default function KnowledgeBaseArticle() {
  return (
    <HelpArticleView
      article={HELP_ARTICLES[0]}
      articles={HELP_ARTICLES}
      categories={HELP_CATEGORIES}
      onFeedback={(f) =>
        toast(f.helpful ? "Marked helpful" : `Not helpful: ${f.reason}`)
      }
      className="w-full"
    />
  )
}
