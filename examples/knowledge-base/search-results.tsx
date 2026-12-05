"use client"

import * as React from "react"

import {
  HelpSearch,
  HelpSearchResults,
} from "@/components/opngw/knowledge-base"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

/** A results page: the compact search on top, matches with highlighted words below. */
export default function KnowledgeBaseSearchResults() {
  const [query, setQuery] = React.useState("refund card")
  return (
    <div className="flex w-full flex-col gap-4">
      <HelpSearch
        size="default"
        articles={HELP_ARTICLES}
        categories={HELP_CATEGORIES}
        defaultQuery={query}
        onSubmit={setQuery}
      />
      <p className="text-sm text-muted-foreground">Results for “{query}”</p>
      <HelpSearchResults
        query={query}
        articles={HELP_ARTICLES}
        categories={HELP_CATEGORIES}
      />
    </div>
  )
}
